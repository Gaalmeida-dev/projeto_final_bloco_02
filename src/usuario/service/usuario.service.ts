import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../entities/usuario.entity';
import { isMaiorDeIdade } from '../../util/idade.utils';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
  ) {}

  async findAll(): Promise<Usuario[]> {
    return this.usuarioRepository.find();
  }

  async findById(id: number): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({ where: { id } });
    if (!usuario)
      throw new HttpException('Usuário não encontrado!', HttpStatus.NOT_FOUND);
    return usuario;
  }

  async findByUsuario(usuario: string): Promise<Usuario | null> {
  return this.usuarioRepository.findOne({ 
    where: { usuario } 
  });
}
  async create(usuario: Usuario): Promise<Usuario> {
    if (!isMaiorDeIdade(usuario.dataNascimento))
      throw new HttpException(
        'Usuário deve ser maior de 18 anos!',
        HttpStatus.BAD_REQUEST,
      );

    const buscaUsuario = await this.findByUsuario(usuario.usuario);
    if (buscaUsuario)
      throw new HttpException('Usuário já existe!', HttpStatus.BAD_REQUEST);

    usuario.senha = await bcrypt.hash(usuario.senha, 10);
    return this.usuarioRepository.save(usuario);
  }

  async update(usuario: Usuario): Promise<Usuario> {
    const buscaUsuario = await this.findById(usuario.id);
    if (!buscaUsuario)
      throw new HttpException('Usuário não encontrado!', HttpStatus.NOT_FOUND);

    if (!isMaiorDeIdade(usuario.dataNascimento))
      throw new HttpException(
        'Usuário deve ser maior de 18 anos!',
        HttpStatus.BAD_REQUEST,
      );

    const senhaIgual = await bcrypt.compare(usuario.senha, buscaUsuario.senha);
    if (!senhaIgual) {
      usuario.senha = await bcrypt.hash(usuario.senha, 10);
    } else {
      usuario.senha = buscaUsuario.senha;
    }

    return this.usuarioRepository.save(usuario);
  }
}