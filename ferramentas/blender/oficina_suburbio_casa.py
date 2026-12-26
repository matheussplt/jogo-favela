from kit_oficina import limpar_cena, mats, volume, salvar, Casa, mureta, caixa_dagua, ar_condicionado, varanda, cobertura_leve, tanque

# --- Configuração inicial ---
limpar_cena()
mats(dict(
    tijolo='#d9c0b0',
    reboco='#b0a898',
    pintada='#c9ad80',
    laje='#9d978c',
    concreto='#c9c5bb',
    zinco=True
))

c = Casa()

# --- Volume principal de 2 andares ---
# Lote urbano de subúrbio carioca: frente para -y (baixo no eixo y)
# x de -4 a 3 (7,5m de largura), y de -5 a 4 (9m de profundidade)
t = volume(c, dict(
    x0=-4, x1=3,
    y0=-5, y1=4,
    andares=2,
    acab=['pintada', 'pintada']  # pintura desbotada nos dois andares
), 0.3)

# Extrair limites da laje superior do volume principal
X0, X1, Y0, Y1, Z = t

# ========== Elementos no volume principal ==========

# 1. Mureta (platibanda) ao redor da laje do último andar
mureta(c, X0, X1, Y0, Y1, Z, lados=('-y', '+x', '+y', '-x'), altura=0.9)

# 2. Caixa d'água na laje (lado traseiro-direito)
caixa_dagua(c, X1 - 0.9, Y1 - 1.0, Z, r=0.55, h=0.85, base=0)

# 3. Ar-condicionado na parede lateral (+x direção)
ar_condicionado(c, X1 + 0.1, (Y0 + Y1) / 2, Z + 0.2, lado='+x')

# 4. Varanda no 2º piso na frente (-y direção)
# porta=False para criar varanda sem porta de entrada (apenas grade e plataforma)
varanda(c, -4, 3, Y0, 5.0, mat='pintada', porta=False)

# --- Anexo de 1 piso ao lado (+x direção) ---
annex_t = volume(c, dict(
    x0=3, x1=5,       # 2m de extensão ao lado direito da casa principal
    y0=-5, y1=4,      # mesma profundidade da casa principal
    andares=1,        # 1 andar
    acab=['pintada']  # mesma pintura desbotada
), 0.3)

# Extrair limites do anexo para o telhado
X0a, X1a, Y0a, Y1a, Za = annex_t

# ========== Telhado no anexo ==========

# Cobertura leve de zinco no anexo (telha metálica simples)
cobertura_leve(c, X0a, X1a, Y0a, Y1a, Za, h=2.3, mat='zinco', queda=0.35)

# ========== Tanque na laje da casa principal ==========

# Tanque de lavar roupa na laje, no fundo da propriedade
tanque(c, (X0 + X1) / 2, Y1 - 1.0, Z)

# --- Exportação ---
ob = c.objeto('casa_suburbio_03')
salvar(ob, 'casa_suburbio_03')