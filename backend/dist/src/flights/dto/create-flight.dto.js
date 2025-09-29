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
exports.CreateFlightDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateFlightDto {
}
exports.CreateFlightDto = CreateFlightDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'HY-201' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateFlightDto.prototype, "flightNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'c0a80101-0000-0000-0000-000000000001' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateFlightDto.prototype, "departureAirportId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'c0a80101-0000-0000-0000-000000000002' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateFlightDto.prototype, "arrivalAirportId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-05-12T08:00:00.000Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateFlightDto.prototype, "departureTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2024-05-12T12:40:00.000Z' }),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateFlightDto.prototype, "arrivalTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'c0a80101-0000-0000-0000-000000000003' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateFlightDto.prototype, "planeId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1250000 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateFlightDto.prototype, "basePrice", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 20 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateFlightDto.prototype, "economySeats", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 10 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateFlightDto.prototype, "businessSeats", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 4 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateFlightDto.prototype, "vipSeats", void 0);
//# sourceMappingURL=create-flight.dto.js.map