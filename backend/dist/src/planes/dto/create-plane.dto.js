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
exports.CreatePlaneDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreatePlaneDto {
}
exports.CreatePlaneDto = CreatePlaneDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'Airbus A320' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePlaneDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'A320-NEO' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePlaneDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'c0a80101-0000-0000-0000-000000000004' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreatePlaneDto.prototype, "companyId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 150 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreatePlaneDto.prototype, "totalSeats", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 120 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreatePlaneDto.prototype, "economySeats", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 24 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreatePlaneDto.prototype, "businessSeats", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 6 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreatePlaneDto.prototype, "vipSeats", void 0);
//# sourceMappingURL=create-plane.dto.js.map