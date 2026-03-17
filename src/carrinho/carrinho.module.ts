import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Carrinho } from './entities/carrinho.entity';
import { CarrinhoItem } from './entities/carrinho-item.entity';
import { CarrinhoService } from './servicies/carrinho.service';
import { CarrinhoController } from './controllers/carrinho.controller';
import { ProdutoModule } from '../produto/produto.module';
import { UsuarioModule } from '../usuario/usuario.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Carrinho, CarrinhoItem]),
    ProdutoModule,
    UsuarioModule,
  ],
  providers: [CarrinhoService],
  controllers: [CarrinhoController],
})
export class CarrinhoModule {}