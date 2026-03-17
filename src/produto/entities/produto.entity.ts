import { IsNotEmpty, IsNumber, IsPositive, MaxLength, Min } from "class-validator";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { NumericTransformer } from "../../util/numerictransformer";
import { Categoria } from "../../categoria/entities/categoria.entity";

@Entity({ name: 'tb_produtos' })
export class Produto {
    @PrimaryGeneratedColumn()
    id: number;

    @IsNotEmpty()
    @MaxLength(100)
    @Column({ length:100, nullable: false})
    nome: string;

    @IsNotEmpty()
    @MaxLength(500)
    @Column({ length:500, nullable: false })
    descricao: string;

    @IsNotEmpty()
    @IsPositive()
    @Column({
        type: 'decimal',
        precision: 8,
        scale: 2, 
        nullable: false, 
        transformer: new NumericTransformer(),
    }) 
    preco: number;

    @IsNumber() 
    @IsNotEmpty()
    @Min(0) 
    quantidade: number;

    @ManyToOne(() => Categoria, (categoria) => categoria.produtos, {
        onDelete: 'CASCADE',
    })
    categoria: Categoria

}