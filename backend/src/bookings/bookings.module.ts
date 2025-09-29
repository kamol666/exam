import { Module } from '@nestjs/common';

import { FlightsModule } from '../flights/flights.module';
import { LoyaltyModule } from '../loyalty/loyalty.module';
import { TicketsModule } from '../tickets/tickets.module';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [FlightsModule, TicketsModule, LoyaltyModule],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
