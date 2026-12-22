import { Transform } from "class-transformer";
import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class UpdateMeDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  /** BCP 47 language tag, e.g. "en" or "fr-CA". */
  @IsOptional()
  @Matches(/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/)
  @MaxLength(20)
  locale?: string;

  /** IANA time zone, e.g. "Africa/Douala". */
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;
}
