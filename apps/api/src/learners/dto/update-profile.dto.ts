import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
} from "class-validator";
import { Weekday } from "../../generated/prisma/client";

/** PATCH semantics: omitted = unchanged, null (where allowed) = clear. */
export class UpdateProfileDto {
  /** Exam code. Defaults to the exam of the chosen variant; only "ielts" exists today. */
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  exam?: string;

  /** Variant code within the exam, e.g. "academic" | "general". */
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  variant?: string;

  /** Overall target, 0–9 in 0.5 steps for IELTS. */
  @ValidateIf((_, v) => v !== null)
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(9)
  targetScore?: number | null;

  @ValidateIf((_, v) => v !== null)
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(9)
  currentLevel?: number | null;

  /** ISO date (YYYY-MM-DD) of the booked exam, or null when not booked. */
  @ValidateIf((_, v) => v !== null)
  @IsOptional()
  @IsISO8601({ strict: true })
  examDate?: string | null;

  /** ISO 3166-1 alpha-2 code, e.g. "GB", or null to clear. */
  @ValidateIf((_, v) => v !== null)
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/)
  country?: string | null;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  minutesPerDay?: number;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(7)
  @IsEnum(Weekday, { each: true })
  studyDays?: Weekday[];

  /** Skill codes the learner wants to focus on, e.g. ["writing", "speaking"]. */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  focusSkills?: string[];
}
