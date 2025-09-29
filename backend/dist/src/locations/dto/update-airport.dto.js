"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateAirportDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_airport_dto_1 = require("./create-airport.dto");
class UpdateAirportDto extends (0, swagger_1.PartialType)(create_airport_dto_1.CreateAirportDto) {
}
exports.UpdateAirportDto = UpdateAirportDto;
//# sourceMappingURL=update-airport.dto.js.map