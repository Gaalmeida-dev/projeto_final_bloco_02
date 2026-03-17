import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioService } from '../../usuario/service/usuario.service';
import { UsuarioLogin } from '../entities/usuariologin.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private usuarioService: UsuarioService,
    private jwtService: JwtService,
  ) {}

  async login(usuarioLogin: UsuarioLogin): Promise<any> {
    const buscaUsuario = await this.usuarioService.findByUsuario(
      usuarioLogin.usuario,
    );

    if (!buscaUsuario)
      throw new HttpException('Usuário não encontrado!', HttpStatus.NOT_FOUND);

    const match = await bcrypt.compare(usuarioLogin.senha, buscaUsuario.senha);

    if (!match)
      throw new HttpException('Senha incorreta!', HttpStatus.UNAUTHORIZED);

    const payload = {
      sub: buscaUsuario.id,
      usuario: buscaUsuario.usuario,
      nome: buscaUsuario.nome,
    };

    return {
      id: buscaUsuario.id,
      nome: buscaUsuario.nome,
      usuario: buscaUsuario.usuario,
      foto: buscaUsuario.foto,
      token: `Bearer ${this.jwtService.sign(payload)}`,
    };
  }
}