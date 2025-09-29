"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchFlightsDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const travel_class_enum_1 = require("../../tickets/dto/travel-class.enum");
class SearchFlightsDto {
}
exports.SearchFlightsDto = SearchFlightsDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'c0a80101-0000-0000-0000-000000000001' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], SearchFlightsDto.prototype, "fromAirportId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'c0a80101-0000-0000-0000-000000000002' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], SearchFlightsDto.prototype, "toAirportId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-05-12' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], SearchFlightsDto.prototype, "departureDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: '2024-05-20' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], SearchFlightsDto.prototype, "returnDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: travel_class_enum_1.TravelClass, required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(travel_class_enum_1.TravelClass),
    __metadata("design:type", String)
], SearchFlightsDto.prototype, "travelClass", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, default: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], SearchFlightsDto.prototype, "roundTrip", void 0);
//# sourceMappingURL=search-flights.dto.js.map