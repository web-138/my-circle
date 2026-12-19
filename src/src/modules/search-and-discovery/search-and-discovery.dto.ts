import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateDiscoverContentDto {
  @IsUUID()
  circleId!: string;

  @IsIn(['reel', 'announcement'])
  type!: 'reel' | 'announcement';

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  subtitle?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(1600)
  summary!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  categoryLabel?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  tags?: string[];

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  region!: string;

  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  mediaUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  durationSec?: number;
}
