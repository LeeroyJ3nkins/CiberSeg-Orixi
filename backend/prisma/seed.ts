import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

// 1. Instanciamos o adaptador usando a URL do seu .env
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });

// 2. Injetamos o adaptador no construtor do Prisma
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Iniciando o seed do banco de dados (CiberSeg)...');

  // 1. Criando 4 Vídeos Base
  await prisma.video.createMany({
    data: [
      {
        titulo: 'Como Identificar Golpes no WhatsApp e Pix',
        descricao: 'Aprenda as técnicas mais comuns usadas por criminosos para clonar contas.',
        duracao: '05:20',
        categoria: 'Prevenção de Golpes',
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
      },
      {
        titulo: 'Segurança em Links Suspeitos e Phishing',
        descricao: 'Entenda como verificar se um link de SMS ou E-mail é realmente seguro.',
        duracao: '04:15',
        categoria: 'Navegação Segura',
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
      },
      {
        titulo: 'Engenharia Social: O Hackeamento Humano',
        descricao: 'Como invasores manipulam a psicologia para roubar dados sem usar vírus.',
        duracao: '06:30',
        categoria: 'Conscientização',
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
      },
      {
        titulo: 'Criando Senhas Fortes e Gerenciadores',
        descricao: 'Pare de usar a mesma senha para tudo. Aprenda a blindar seus acessos.',
        duracao: '03:45',
        categoria: 'Proteção de Contas',
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
      }
    ],
    skipDuplicates: true,
  });

  // 2. Criando 4 Perguntas para o Quiz
  await prisma.perguntaQuiz.createMany({
    data: [
      {
        texto: 'Qual a atitude mais segura ao receber um link por SMS dizendo que sua conta foi bloqueada?',
        alternativas: [
          'Clicar imediatamente para desbloquear.',
          'Ignorar o link e acessar o aplicativo oficial do banco para verificar.',
          'Encaminhar o SMS para os amigos avisando do erro.',
          'Responder o SMS com sua senha para provar identidade.'
        ],
        respostaCorretaIndex: 1
      },
      {
        texto: 'O que é a Autenticação em 2 Etapas (MFA)?',
        alternativas: [
          'Ter duas senhas iguais para o mesmo aplicativo.',
          'Uma camada extra de segurança que exige um código além da senha.',
          'Um aplicativo que limpa vírus do celular.',
          'Um método de pagar compras online.'
        ],
        respostaCorretaIndex: 1
      },
      {
        texto: 'Como identificar um possível site falso de comércio eletrônico?',
        alternativas: [
          'Preços excessivamente baixos, erros de português e ausência de cadeado (HTTPS).',
          'O site tem muitas cores brilhantes e pop-ups.',
          'O site pede para você criar uma conta com e-mail.',
          'Sempre que a loja não tiver um endereço físico na sua cidade.'
        ],
        respostaCorretaIndex: 0
      },
      {
        texto: 'Qual é a melhor prática para criar e gerenciar senhas seguras?',
        alternativas: [
          'Usar sua data de nascimento para não esquecer.',
          'Usar a mesma senha complexa em todas as suas contas.',
          'Utilizar frases longas (passphrases) e um cofre/gerenciador de senhas.',
          'Anotar todas as senhas em um papel e colar no monitor.'
        ],
        respostaCorretaIndex: 2
      }
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seed concluído! 4 vídeos e 4 perguntas inseridos com sucesso.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });