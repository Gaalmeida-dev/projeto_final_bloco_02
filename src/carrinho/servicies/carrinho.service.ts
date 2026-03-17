import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Carrinho, StatusCarrinho } from '../entities/carrinho.entity';
import { CarrinhoItem } from '../entities/carrinho-item.entity';
import { ProdutoService } from '../../produto/service/produto.service';
import { UsuarioService } from '../../usuario/service/usuario.service';

@Injectable()
export class CarrinhoService {
  constructor(
    @InjectRepository(Carrinho)
    private carrinhoRepository: Repository<Carrinho>,
    @InjectRepository(CarrinhoItem)
    private itemRepository: Repository<CarrinhoItem>,
    private produtoService: ProdutoService,
    private usuarioService: UsuarioService,
  ) {}

  async getCarrinhoAberto(usuarioId: number): Promise<Carrinho> {
    let carrinho = await this.carrinhoRepository.findOne({
      where: { usuario: { id: usuarioId }, status: StatusCarrinho.ABERTO },
      relations: ['itens', 'itens.produto'],
    });
    if (!carrinho) {
      const usuario = await this.usuarioService.findById(usuarioId);
      carrinho = this.carrinhoRepository.create({
        usuario,
        status: StatusCarrinho.ABERTO,
        total: 0,
        itens: [],
      });
      await this.carrinhoRepository.save(carrinho);
    }
    return carrinho;
  }

  async adicionarItem(usuarioId: number, produtoId: number, quantidade: number): Promise<Carrinho> {
    const carrinho = await this.getCarrinhoAberto(usuarioId);
    const produto = await this.produtoService.findById(produtoId);

    let item = carrinho.itens.find((i) => i.produto.id === produtoId);
    const quantidadeFinal = item ? item.quantidade + quantidade : quantidade;

    if (produto.quantidade < quantidadeFinal)
      throw new HttpException('Estoque insuficiente!', HttpStatus.BAD_REQUEST);

    if (item) {
      item.quantidade = quantidadeFinal;
      await this.itemRepository.save(item);
    } else {
      item = this.itemRepository.create({
        produto,
        quantidade,
        precoUnitario: produto.preco,
        carrinho,
      });
      await this.itemRepository.save(item);
    }

    return this.recalcularTotal(carrinho.id);
  }

  async removerItem(usuarioId: number, itemId: number): Promise<Carrinho> {
    const carrinho = await this.getCarrinhoAberto(usuarioId);
    const item = carrinho.itens.find((i) => i.id === itemId);
    if (!item)
      throw new HttpException('Item não encontrado no carrinho!', HttpStatus.NOT_FOUND);

    await this.itemRepository.delete(itemId);
    return this.recalcularTotal(carrinho.id);
  }

  async finalizarCompra(usuarioId: number): Promise<Carrinho> {
    const carrinho = await this.getCarrinhoAberto(usuarioId);
    if (carrinho.itens.length === 0)
      throw new HttpException('Carrinho vazio!', HttpStatus.BAD_REQUEST);

    for (const item of carrinho.itens) {
      const produto = await this.produtoService.findById(item.produto.id);
      if (produto.quantidade < item.quantidade) {
        throw new HttpException(`O produto ${produto.nome} não possui estoque suficiente!`, HttpStatus.BAD_REQUEST);
      }
      produto.quantidade -= item.quantidade;
      await this.produtoService['produtoRepository'].save(produto);
    }

    carrinho.status = StatusCarrinho.FINALIZADO;
    return this.carrinhoRepository.save(carrinho);
  }

  private async recalcularTotal(carrinhoId: number): Promise<Carrinho> {
    const carrinhoAtualizado = await this.carrinhoRepository.findOne({
      where: { id: carrinhoId },
      relations: ['itens'],
    });

    if (!carrinhoAtualizado) {
      throw new HttpException('Carrinho não encontrado!', HttpStatus.NOT_FOUND);
    }

    const total = (carrinhoAtualizado.itens || []).reduce(
      (acc, item) => acc + Number(item.precoUnitario) * item.quantidade,
      0,
    );

    carrinhoAtualizado.total = parseFloat(total.toFixed(2));
    return this.carrinhoRepository.save(carrinhoAtualizado);
  }
}