import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateNewsDto {
  @ApiProperty({ example: 'My Airways opens new route to London' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'my-airways-opens-new-route-to-london' })
  @IsString()
  slug: string;

  @ApiProperty({ example: 'Short summary', required: false })
  @IsOptional()
  @IsString()
  excerpt?: string;

  @ApiProperty({ example: '<p>Detailed content...</p>' })
  @IsString()
  content: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}
