import { BadRequestException, Injectable } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { UpdateProfileDto } from "./dto/update-profile.dto";

export interface ProfileDto {
  exam: string | null;
  variant: string | null;
  targetScore: number | null;
  currentLevel: number | null;
  /** YYYY-MM-DD */
  examDate: string | null;
  country: string | null;
  minutesPerDay: number;
  studyDays: string[];
  focusSkills: string[];
  onboarded: boolean;
}

const profileInclude = {
  examVariant: { include: { exam: true } },
  focusSkills: { include: { skill: true } },
} satisfies Prisma.LearnerProfileInclude;

type ProfileRow = Prisma.LearnerProfileGetPayload<{ include: typeof profileInclude }>;

/** IELTS-style scores move in half-band steps. Other exams will carry their own step in config. */
const isHalfStep = (n: number) => Number.isInteger(n * 2);

@Injectable()
export class LearnersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string): Promise<ProfileDto> {
    const profile = await this.prisma.learnerProfile.upsert({
      where: { userId },
      update: {},
      create: { userId },
      include: profileInclude,
    });
    return toProfileDto(profile);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<ProfileDto> {
    for (const [field, value] of [
      ["targetScore", dto.targetScore],
      ["currentLevel", dto.currentLevel],
    ] as const) {
      if (typeof value === "number" && !isHalfStep(value)) {
        throw new BadRequestException(`${field} must be a multiple of 0.5`);
      }
    }
    if (dto.examDate && dto.examDate < today())
      throw new BadRequestException("examDate cannot be in the past");

    const variantId =
      dto.variant !== undefined ? await this.resolveVariantId(dto.exam, dto.variant) : undefined;
    const skillIds = dto.focusSkills
      ? await this.resolveSkillIds(userId, dto, dto.focusSkills)
      : undefined;

    const profile = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.learnerProfile.upsert({
        where: { userId },
        create: { userId },
        update: {},
        select: { id: true },
      });
      if (skillIds) {
        await tx.learnerFocusSkill.deleteMany({ where: { profileId: updated.id } });
        await tx.learnerFocusSkill.createMany({
          data: skillIds.map((skillId) => ({ profileId: updated.id, skillId })),
        });
      }
      return tx.learnerProfile.update({
        where: { id: updated.id },
        data: {
          ...(variantId !== undefined && { examVariantId: variantId }),
          ...(dto.targetScore !== undefined && { targetScore: dto.targetScore }),
          ...(dto.currentLevel !== undefined && { currentLevel: dto.currentLevel }),
          ...(dto.examDate !== undefined && {
            examDate: dto.examDate ? new Date(dto.examDate) : null,
          }),
          ...(dto.country !== undefined && { country: dto.country }),
          ...(dto.minutesPerDay !== undefined && { minutesPerDay: dto.minutesPerDay }),
          ...(dto.studyDays !== undefined && { studyDays: dto.studyDays }),
        },
        include: profileInclude,
      });
    });
    return toProfileDto(profile);
  }

  /** Marks onboarding done. A variant must be chosen first (FR-005, FR-007). */
  async completeOnboarding(userId: string, answers?: UpdateProfileDto): Promise<ProfileDto> {
    // Saving the answers and finishing happen in one request, so the app cannot end up
    // "onboarded" with an empty profile if the connection drops between two calls.
    const current = answers ? await this.updateProfile(userId, answers) : await this.getProfile(userId);
    if (!current.variant)
      throw new BadRequestException("Choose an exam variant before finishing onboarding");
    const profile = await this.prisma.learnerProfile.update({
      where: { userId },
      data: { onboardedAt: new Date() },
      include: profileInclude,
    });
    // TODO(study-plans): generate the initial study plan here (FR-007, FR-087).
    return toProfileDto(profile);
  }

  private async resolveVariantId(
    examCode: string | undefined,
    variantCode: string,
  ): Promise<string> {
    const variant = await this.prisma.examVariant.findFirst({
      where: {
        code: variantCode,
        isActive: true,
        exam: { isActive: true, ...(examCode && { code: examCode }) },
      },
      select: { id: true },
    });
    if (!variant) throw new BadRequestException(`Unknown exam variant "${variantCode}"`);
    return variant.id;
  }

  private async resolveSkillIds(
    userId: string,
    dto: UpdateProfileDto,
    codes: string[],
  ): Promise<string[]> {
    if (codes.length === 0) return [];
    const examId = await this.resolveExamId(userId, dto);
    const skills = await this.prisma.skill.findMany({
      where: { examId, code: { in: codes } },
      select: { id: true, code: true },
    });
    const unknown = codes.filter((code) => !skills.some((s) => s.code === code));
    if (unknown.length) throw new BadRequestException(`Unknown skills: ${unknown.join(", ")}`);
    return skills.map((s) => s.id);
  }

  /** The exam the skills belong to: the one in this request, else the learner's saved variant's exam. */
  private async resolveExamId(userId: string, dto: UpdateProfileDto): Promise<string> {
    if (dto.variant) {
      const v = await this.prisma.examVariant.findFirst({
        where: { code: dto.variant, ...(dto.exam && { exam: { code: dto.exam } }) },
        select: { examId: true },
      });
      if (v) return v.examId;
    }
    const profile = await this.prisma.learnerProfile.findUnique({
      where: { userId },
      select: { examVariant: { select: { examId: true } } },
    });
    if (!profile?.examVariant)
      throw new BadRequestException("Choose an exam variant before selecting focus skills");
    return profile.examVariant.examId;
  }
}

const today = () => new Date().toISOString().slice(0, 10);

const toProfileDto = (p: ProfileRow): ProfileDto => ({
  exam: p.examVariant?.exam.code ?? null,
  variant: p.examVariant?.code ?? null,
  targetScore: p.targetScore ? p.targetScore.toNumber() : null,
  currentLevel: p.currentLevel ? p.currentLevel.toNumber() : null,
  examDate: p.examDate ? p.examDate.toISOString().slice(0, 10) : null,
  country: p.country,
  minutesPerDay: p.minutesPerDay,
  studyDays: p.studyDays,
  focusSkills: p.focusSkills.map((f) => f.skill.code),
  onboarded: p.onboardedAt !== null,
});
