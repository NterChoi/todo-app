import { PartialType } from '@nestjs/swagger';
import { CreateProjectDto } from './create-project.dto.js';
import { ValidateIf } from 'class-validator';

export class UpdateProjectDto extends PartialType(CreateProjectDto) {
  // PartialType이 붙인 @IsOptional은 null도 통과시킴 → undefined(미전송)만 건너뛰도록 대체
  @ValidateIf((_, value) => value !== undefined)
  name?: string;
}
