import { Controller, Get, Param } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Public } from "../common/decorators/public.decorator";
import { ExamsService } from "./exams.service";

@ApiTags("exams")
@Public()
@Controller("exams")
export class ExamsController {
  constructor(private readonly exams: ExamsService) {}

  @Get()
  list() {
    return this.exams.list();
  }

  @Get(":code")
  get(@Param("code") code: string) {
    return this.exams.get(code);
  }
}
