import { Body, Controller, Get, Post } from '@nestjs/common';
import { Roles } from '../auth/auth.decorators';
import { requestValidationPipe } from '../common/request-validation.pipe';
import { CatalogService } from './catalog.service';
import { CreateCatalogProductDto } from './dto/create-catalog-product.dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  findAll() {
    return this.catalogService.findAll();
  }

  // NUEVO: solo el administrador agrega productos al catálogo maestro
  @Roles('admin')
  @Post()
  create(@Body(requestValidationPipe) dto: CreateCatalogProductDto) {
    return this.catalogService.create(dto);
  }
}

//POST /catalog → solo admin. Un usuario normal recibe 403
//@Body(requestValidationPipe): valida el DTO, si algo está mal responde 400
//el controlador solo recibe y delega; la lógica va en el servicio