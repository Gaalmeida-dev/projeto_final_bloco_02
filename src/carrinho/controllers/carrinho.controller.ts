import {
  Controller, Delete, Get, HttpCode, HttpStatus,
  Param, ParseIntPipe, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { CarrinhoService } from '../servicies/carrinho.service';
import { JwtAuthGuard } from '../../auth/guard/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('/carrinho')
export class CarrinhoController {
  constructor(private readonly carrinhoService: CarrinhoService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  verCarrinho(@Req() req: any) {
    return this.carrinhoService.getCarrinhoAberto(req.user.sub);
  }

  @Post('/adicionar/:produtoId')
  @HttpCode(HttpStatus.OK)
  adicionar(
    @Req() req: any,
    @Param('produtoId', ParseIntPipe) produtoId: number,
    @Query('quantidade', ParseIntPipe) quantidade: number,
  ) {
    return this.carrinhoService.adicionarItem(req.user.sub, produtoId, quantidade);
  }

  @Delete('/remover/:itemId')
  @HttpCode(HttpStatus.OK)
  remover(@Req() req: any, @Param('itemId', ParseIntPipe) itemId: number) {
    return this.carrinhoService.removerItem(req.user.sub, itemId);
  }

  @Post('/finalizar')
  @HttpCode(HttpStatus.OK)
  finalizar(@Req() req: any) {
    return this.carrinhoService.finalizarCompra(req.user.sub);
  }
}