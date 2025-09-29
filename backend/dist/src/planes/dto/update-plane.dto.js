"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePlaneDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const create_plane_dto_1 = require("./create-plane.dto");
class UpdatePlaneDto extends (0, swagger_1.PartialType)(create_plane_dto_1.CreatePlaneDto) {
}
exports.UpdatePlaneDto = UpdatePlaneDto;
//# sourceMappingURL=update-plane.dto.js.map