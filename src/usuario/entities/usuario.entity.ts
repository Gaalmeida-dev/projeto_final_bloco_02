import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'tb_usuarios' })
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  @IsNotEmpty()
  @MaxLength(255)
  @Column({ length: 255, nullable: false })
  nome: string;

  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  @Column({ length: 255, nullable: false, unique: true })
  usuario: string;     

  @IsNotEmpty()
  @MinLength(8)
  @Column({ length: 255, nullable: false })
  senha: string;

  @Column({ length: 255, nullable: true })
  foto: string;

  @IsNotEmpty()
  @Column({ type: 'date', nullable: false })
  dataNascimento: Date;
}