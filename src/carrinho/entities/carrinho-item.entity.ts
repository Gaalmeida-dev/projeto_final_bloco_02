import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Produto } from '../../produto/entities/produto.entity';
import { Carrinho } from './carrinho.entity';
import { NumericTransformer } from '../../util/numerictransformer';

@Entity({ name: 'tb_carrinho_itens' })
export class CarrinhoItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, default: 1 })
  quantidade: number;

  @Column({
    type: 'decimal', precision: 8, scale: 2, nullable: false,
    transformer: new NumericTransformer(),
  })
  precoUnitario: number;

  @ManyToOne(() => Produto, { eager: true, onDelete: 'CASCADE' })
  produto: Produto;

  @ManyToOne(() => Carrinho, (carrinho) => carrinho.itens, { onDelete: 'CASCADE' })
  carrinho: Carrinho;
}
