import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface ExamDto {
  code: string;
  name: string;
  description: string | null;
  languageCode: string;
  variants: { code: string; name: string; description: string | null }[];
  skills: {
    code: string;
    name: string;
    durationMinutes: number | null;
    questionCount: number | null;
  }[];
}

@Injectable()
export class ExamsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<ExamDto[]> {
    const exams = await this.prisma.exam.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      include: {
        variants: { where: { isActive: true }, orderBy: { position: "asc" } },
        skills: { orderBy: { position: "asc" } },
      },
    });
    return exams.map((exam) => ({
      code: exam.code,
      name: exam.name,
      description: exam.description,
      languageCode: exam.languageCode,
      variants: exam.variants.map((v) => ({
        code: v.code,
        name: v.name,
        description: v.description,
      })),
      skills: exam.skills.map((s) => ({
        code: s.code,
        name: s.name,
        durationMinutes: s.durationMinutes,
        questionCount: s.questionCount,
      })),
    }));
  }

  async get(code: string): Promise<ExamDto> {
    const exam = (await this.list()).find((e) => e.code === code);
    if (!exam) throw new NotFoundException(`Exam "${code}" not found`);
    return exam;
  }
}
