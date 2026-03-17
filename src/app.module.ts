import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Produto } from './produto/entities/produto.entity';
import { Categoria } from './categoria/entities/categoria.entity';
import { ProdutoController } from './produto/controllers/produto.controller';
import { CategoriaController } from './categoria/controllers/categoria.controller';
import { ProdutoService } from './produto/service/produto.service';
import { CategoriaService } from './categoria/services/categoria.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: 'root',      
      database: 'db_farmacia', 
      entities: [Produto, Categoria], 
      synchronize: true, 
    }),
    TypeOrmModule.forFeature([Produto, Categoria]), 
  ],
  controllers: [ProdutoController, CategoriaController], 
  providers: [ProdutoService, CategoriaService],
})
export class AppModule {}