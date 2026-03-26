import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WorkoutPrHighlightDto {
  @ApiProperty()
  exerciseName!: string;

  @ApiProperty({ example: 'MAX_WEIGHT' })
  metric!: string;

  @ApiProperty({ example: 'Макс вес' })
  metricLabel!: string;

  @ApiProperty({ example: 120 })
  value!: number;

  @ApiProperty({ example: '120 кг' })
  formattedValue!: string;
}

export class WorkoutShareCardDto {
  @ApiProperty({ format: 'uuid' })
  workoutId!: string;

  @ApiProperty({ example: '25.03.2026' })
  workoutDate!: string;

  @ApiProperty({ type: [String] })
  mainExercises!: string[];

  @ApiProperty({ example: 5420 })
  totalVolume!: number;

  @ApiProperty({ example: '5420 кг' })
  totalVolumeLabel!: string;

  @ApiPropertyOptional({ type: WorkoutPrHighlightDto, nullable: true })
  prHighlight!: WorkoutPrHighlightDto | null;

  @ApiProperty()
  telegramText!: string;

  @ApiProperty({
    description: 'Ready-to-open Telegram share URL',
    example: 'https://t.me/share/url?url=http%3A%2F%2Flocalhost%3A5173&text=...',
  })
  telegramShareUrl!: string;

  @ApiProperty({
    description: 'SVG share card markup optimized for Telegram-friendly aspect ratio',
  })
  imageSvg!: string;
}
