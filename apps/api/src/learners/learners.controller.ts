import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthUser } from "../common/decorators/current-user.decorator";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { LearnersService } from "./learners.service";

@ApiTags("learner")
@ApiBearerAuth()
@Controller("learner")
export class LearnersController {
  constructor(private readonly learners: LearnersService) {}

  @Get("profile")
  profile(@CurrentUser() user: AuthUser) {
    return this.learners.getProfile(user.id);
  }

  @Patch("profile")
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.learners.updateProfile(user.id, dto);
  }

  @Post("onboarding/complete")
  @HttpCode(HttpStatus.OK)
  /** Optionally takes the onboarding answers (same shape as PATCH /learner/profile) and finishes. */
  complete(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.learners.completeOnboarding(user.id, dto);
  }
}
