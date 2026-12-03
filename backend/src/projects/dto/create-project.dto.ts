import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsHexColor,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({
    type: 'string',
    example: 'todo 앱 개발하기',
    maxLength: 100,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    type: 'string',
    nullable: true,
    example: '#FF5733',
    description: 'color: #RRGGBB',
    maxLength: 7,
    minLength: 7,
  })
  @IsOptional()
  @IsHexColor()
  @Length(7, 7) // IsHexColor + 길이 7 = #RRGGBB만 허용
  color?: string | null;
}
