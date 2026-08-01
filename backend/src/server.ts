import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const app = express();
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

app.use(cors());
app.use(express.json());

// ==========================================
// MÓDULO 1: ROTAS DE VÍDEOS
// ==========================================

app.get('/api/videos', async (req, res) => {
  try {
    const videos = await prisma.video.findMany();
    res.json(videos);
  } catch (error) {
    res.status(500).json({ erro: 'Falha ao buscar vídeos.' });
  }
});

app.post('/api/videos', async (req, res) => {
  try {
    const { titulo, url, descricao, duracao, categoria } = req.body;
    const novoVideo = await prisma.video.create({
      data: { titulo, url, descricao, duracao, categoria },
    });
    res.status(201).json(novoVideo);
  } catch (error) {
    res.status(500).json({ erro: 'Falha ao salvar o vídeo no banco.' });
  }
});

app.delete('/api/videos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.video.delete({
      where: { id: Number(id) },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ erro: 'Falha ao excluir o vídeo.' });
  }
});

// ==========================================
// MÓDULO 2: ROTAS DE PERGUNTAS (QUIZ)
// ==========================================

app.get('/api/perguntas', async (req, res) => {
  try {
    const perguntas = await prisma.perguntaQuiz.findMany();
    res.json(perguntas);
  } catch (error) {
    res.status(500).json({ erro: 'Falha ao buscar perguntas.' });
  }
});

app.post('/api/perguntas', async (req, res) => {
  try {
    const { texto, alternativas, respostaCorretaIndex } = req.body;
    const novaPergunta = await prisma.perguntaQuiz.create({
      data: {
        texto,
        alternativas, // Salvo como array JSON no Postgres
        respostaCorretaIndex,
      },
    });
    res.status(201).json(novaPergunta);
  } catch (error) {
    res.status(500).json({ erro: 'Falha ao salvar a pergunta.' });
  }
});

app.delete('/api/perguntas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.perguntaQuiz.delete({
      where: { id: Number(id) },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ erro: 'Falha ao excluir a pergunta.' });
  }
});

const PORTA = 3333;
app.listen(PORTA, () => {
  console.log(`🚀 API RESTful rodando com Prisma 7 na porta ${PORTA}`);
});