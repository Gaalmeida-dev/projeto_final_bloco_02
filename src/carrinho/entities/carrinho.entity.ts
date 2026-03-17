import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { CarrinhoItem } from './carrinho-item.entity';
import { NumericTransformer } from '../../util/numerictransformer';

export enum StatusCarrinho {
    ABERTO = 'ABERTO',
    FINALIZADO = 'FINALIZADO',
}

@Entity({ name: 'tb_carrinhos' })
export class Carrinho {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'enum', enum: StatusCarrinho, default: StatusCarrinho.ABERTO })
    status: StatusCarrinho;

    @Column({
        type: 'decimal', precision: 10, scale: 2, default: 0, 
        transformer: new NumericTransformer(),
    }) total: number;

    @ManyToOne(() => Usuario, {eager: true })
    usuario: Usuario;

    @OneToMany(() => CarrinhoItem, (item) => item.carrinho, {
        cascade: true,
        eager: true, 
    })

    itens: CarrinhoItem[];
}