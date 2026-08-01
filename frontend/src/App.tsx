import { useState, useEffect } from 'react'

interface Video {
  id: number
  titulo: string
  descricao: string
  duracao: string
  categoria: string
  urlEmbed: string
  url?: string
}

interface Pergunta {
  id: number
  texto: string
  alternativas: string[]
  respostaCorretaIndex: number
}

// Utilitário Profissional: Parser de URL do YouTube
const formatarYoutubeUrl = (url: string) => {
  if (!url) return ''
  if (url.includes('youtube.com/watch?v=')) {
    return url.replace('youtube.com/watch?v=', 'youtube.com/embed/').split('&')[0]
  }
  if (url.includes('youtu.be/')) {
    return url.replace('youtu.be/', 'youtube.com/embed/').split('?')[0]
  }
  return url
}

export function App() {
  const [abaAtiva, setAbaAtiva] = useState<'videos' | 'quiz' | 'certificados' | 'admin'>('videos')
  const [isAdmin, setIsAdmin] = useState<boolean>(false)

  // Estados dos Dados (Agora iniciam vazios e são preenchidos pelo Banco de Dados)
  const [videos, setVideos] = useState<Video[]>([])
  const [videoAtivo, setVideoAtivo] = useState<Video | null>(null)
  const [perguntas, setPerguntas] = useState<Pergunta[]>([])
  
  // Estado do Quiz (Mantido no LocalStorage para não sobrecarregar o Banco com usuários anônimos)
  const [respostasUsuario, setRespostasUsuario] = useState<{ [key: number]: number }>(() => {
    const salvo = localStorage.getItem('@ciberseg:respostas')
    return salvo ? JSON.parse(salvo) : {}
  })
  const [notaFinal, setNotaFinal] = useState<number | null>(() => {
    const salvo = localStorage.getItem('@ciberseg:nota')
    return salvo ? JSON.parse(salvo) : null
  })
  const [nomeCidadao, setNomeCidadao] = useState<string>(() => localStorage.getItem('@ciberseg:nome') || '')
  
  const [hashCertificado] = useState<string>(crypto.randomUUID().split('-')[0].toUpperCase())
  const dataAtual = new Date().toLocaleDateString('pt-BR')

  const [mostrandoFormVideo, setMostrandoFormVideo] = useState(false)
  const [novoVideo, setNovoVideo] = useState({ titulo: '', urlEmbed: '', descricao: '', categoria: 'Geral', duracao: '00:00' })
  const [mostrandoFormPergunta, setMostrandoFormPergunta] = useState(false)
  const [novaPergunta, setNovaPergunta] = useState({ texto: '', alt0: '', alt1: '', alt2: '', alt3: '', correta: 0 })

  // ==========================================
  // CONEXÃO COM A API NODE.JS (O PADRÃO PROFISSIONAL)
  // ==========================================
  useEffect(() => {
    // Busca os Vídeos do PostgreSQL
    fetch('http://localhost:3333/api/videos')
      .then(res => res.json())
      .then(data => setVideos(data))
      .catch(err => console.error('Erro ao buscar vídeos:', err))

    // Busca as Perguntas do PostgreSQL
    fetch('http://localhost:3333/api/perguntas')
      .then(res => res.json())
      .then(data => setPerguntas(data))
      .catch(err => console.error('Erro ao buscar perguntas:', err))
  }, [])

  // --- FUNÇÕES DO CIDADÃO ---
  const lidarComResposta = (perguntaId: number, alternativaIndex: number) => {
    setRespostasUsuario(prev => ({ ...prev, [perguntaId]: alternativaIndex }))
  }

  const finalizarQuiz = () => {
    let acertos = 0
    perguntas.forEach(pergunta => {
      if (respostasUsuario[pergunta.id] === pergunta.respostaCorretaIndex) acertos++
    })
    const notaCalculada = perguntas.length > 0 ? (acertos / perguntas.length) * 10 : 0
    setNotaFinal(notaCalculada)
  }

  const salvarProgressoUsuario = () => {
    localStorage.setItem('@ciberseg:respostas', JSON.stringify(respostasUsuario))
    if (notaFinal !== null) localStorage.setItem('@ciberseg:nota', JSON.stringify(notaFinal))
    if (nomeCidadao) localStorage.setItem('@ciberseg:nome', nomeCidadao)
    alert('Progresso salvo localmente! Você pode fechar o navegador e voltar mais tarde sem perder as respostas.')
  }

  const limparProgresso = () => {
    localStorage.removeItem('@ciberseg:respostas')
    localStorage.removeItem('@ciberseg:nota')
    localStorage.removeItem('@ciberseg:nome')
    setRespostasUsuario({})
    setNotaFinal(null)
    setNomeCidadao('')
  }

  const baixarPDF = () => {
    const tituloOriginal = document.title
    document.title = `Certificado_${nomeCidadao.replace(/\s+/g, '_')}`
    window.print()
    setTimeout(() => { document.title = tituloOriginal }, 500)
  }

  // --- CONTROLE DE ACESSO DEV ---
  const lidarComLoginAdmin = () => {
    if (isAdmin) {
      setIsAdmin(false)
      setAbaAtiva('videos')
      return
    }
    const senha = prompt('Autenticação de Segurança\nDigite a senha de acesso (Dica: admin2026):')
    if (senha === 'admin2026') {
      setIsAdmin(true)
      setAbaAtiva('admin')
    } else if (senha !== null) {
      alert('Acesso negado. Credenciais incorretas.')
    }
  }

  // --- FUNÇÕES DO ADMIN (API REQUESTS) ---
  const salvarNovoVideo = async () => {
    if (!novoVideo.titulo || !novoVideo.urlEmbed) return
    const urlCorrigida = formatarYoutubeUrl(novoVideo.urlEmbed)
    
    try {
      const resposta = await fetch('http://localhost:3333/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: novoVideo.titulo,
          url: urlCorrigida,
          descricao: novoVideo.descricao,
          duracao: novoVideo.duracao,
          categoria: novoVideo.categoria
        })
      })
      
      const videoSalvo = await resposta.json()
      setVideos([...videos, videoSalvo]) // Atualiza a tela com o dado que veio do banco
      setNovoVideo({ titulo: '', urlEmbed: '', descricao: '', categoria: 'Geral', duracao: '00:00' })
      setMostrandoFormVideo(false)
    } catch {
      alert('Erro de conexão com a API ao salvar o vídeo.')
    }
  }

  const excluirVideo = async (id: number) => {
    try {
      await fetch(`http://localhost:3333/api/videos/${id}`, { method: 'DELETE' })
      setVideos(videos.filter(v => v.id !== id))
    } catch {
      alert('Erro de conexão com a API ao excluir o vídeo.')
    }
  }

  const salvarNovaPergunta = async () => {
    if (!novaPergunta.texto || !novaPergunta.alt0 || !novaPergunta.alt1) return
    
    try {
      const resposta = await fetch('http://localhost:3333/api/perguntas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texto: novaPergunta.texto,
          alternativas: [novaPergunta.alt0, novaPergunta.alt1, novaPergunta.alt2, novaPergunta.alt3].filter(a => a.trim() !== ''),
          respostaCorretaIndex: novaPergunta.correta
        })
      })

      const perguntaSalva = await resposta.json()
      setPerguntas([...perguntas, perguntaSalva])
      setNovaPergunta({ texto: '', alt0: '', alt1: '', alt2: '', alt3: '', correta: 0 })
      setMostrandoFormPergunta(false)
    } catch {
      alert('Erro de conexão com a API ao salvar a pergunta.')
    }
  }

  const excluirPergunta = async (id: number) => {
    try {
      await fetch(`http://localhost:3333/api/perguntas/${id}`, { method: 'DELETE' })
      setPerguntas(perguntas.filter(p => p.id !== id))
    } catch {
      alert('Erro de conexão com a API ao excluir a pergunta.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans print:bg-white print:text-black">
      
      <style>{`
        @media print {
          @page { size: landscape; margin: 10mm; }
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; background-color: white !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-40 print:hidden">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center font-bold text-slate-950">C</div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">CiberSeg Oriximiná</h1>
              <p className="text-xs text-slate-400">Plataforma Cidadã de Conscientização Digital</p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            <button onClick={() => setAbaAtiva('videos')} className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${abaAtiva === 'videos' ? 'bg-slate-800 text-cyan-400 border-slate-700' : 'border-transparent text-slate-400 hover:bg-slate-800'}`}>1. Vídeos</button>
            <button onClick={() => setAbaAtiva('quiz')} className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${abaAtiva === 'quiz' ? 'bg-slate-800 text-cyan-400 border-slate-700' : 'border-transparent text-slate-400 hover:bg-slate-800'}`}>2. Questionário</button>
            <button onClick={() => setAbaAtiva('certificados')} className={`px-4 py-2 rounded-lg text-sm font-medium transition border ${abaAtiva === 'certificados' ? 'bg-slate-800 text-cyan-400 border-slate-700' : 'border-transparent text-slate-400 hover:bg-slate-800'}`}>3. Certificados</button>
            <div className="w-px h-6 bg-slate-800 mx-2"></div>
            <button onClick={lidarComLoginAdmin} className={`px-3 py-2 rounded-lg text-xs font-bold transition border ${isAdmin ? 'bg-purple-500/20 text-purple-400 border-purple-500/50' : 'border-slate-700 text-slate-500 hover:bg-slate-800'}`}>
              {isAdmin ? 'Sair do Admin' : 'Dev Login'}
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 print:p-0 print:m-0 print:max-w-none">
        
        {abaAtiva === 'videos' && (
          <div className="animate-in fade-in duration-500 print:hidden">
            <section className="mb-10 bg-linear-to-r from-slate-900 to-cyan-950/40 p-8 rounded-2xl border border-slate-800">
              <h2 className="text-3xl font-extrabold text-white mb-2">Trilhas de Aprendizado</h2>
              <p className="text-slate-400 text-sm">Assista aos vídeos e prepare-se para o questionário.</p>
            </section>
            
            {videos.length === 0 ? (
              <div className="text-center p-10 bg-slate-900 rounded-xl border border-slate-800 text-slate-400">
                Nenhum vídeo cadastrado no Banco de Dados. Acesse o Dev Login para adicionar conteúdos.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {videos.map((vid) => (
                  <div key={vid.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-lg font-bold text-white mb-2">{vid.titulo}</h4>
                      <p className="text-slate-400 text-sm mb-6">{vid.descricao}</p>
                    </div>
                    {/* Alterado para ler vid.url (a coluna do banco) e preencher em fallback com urlEmbed */}
                    <button onClick={() => setVideoAtivo({ ...vid, urlEmbed: vid.url || vid.urlEmbed })} className="w-full py-2 bg-cyan-500 text-slate-950 font-bold rounded-lg">Assistir Aula ➔</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'quiz' && (
          <div className="animate-in fade-in duration-500 max-w-3xl mx-auto print:hidden">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold text-white">Questionário de Avaliação</h2>
               {Object.keys(respostasUsuario).length > 0 && notaFinal === null && (
                 <button onClick={salvarProgressoUsuario} className="px-4 py-2 bg-slate-800 text-cyan-400 rounded-lg text-sm font-bold border border-slate-700">
                   💾 Salvar Progresso
                 </button>
               )}
            </div>
            
            {perguntas.length === 0 ? (
               <div className="text-center p-10 bg-slate-900 rounded-xl border border-slate-800 text-slate-400">
                 Nenhuma pergunta cadastrada no Banco de Dados. Acesse o Dev Login para adicionar conteúdos.
               </div>
            ) : notaFinal === null ? (
              <div className="space-y-6">
                {perguntas.map((pergunta, index) => (
                  <div key={pergunta.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4"><span className="text-cyan-500 mr-2">{index + 1}.</span>{pergunta.texto}</h3>
                    <div className="space-y-3">
                      {pergunta.alternativas.map((alt, altIndex) => (
                        <label key={altIndex} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${respostasUsuario[pergunta.id] === altIndex ? 'bg-cyan-500/10 border-cyan-500' : 'border-slate-700'}`}>
                          <input type="radio" name={`pergunta-${pergunta.id}`} checked={respostasUsuario[pergunta.id] === altIndex} onChange={() => lidarComResposta(pergunta.id, altIndex)} className="text-cyan-500" />
                          <span className="text-sm">{alt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={finalizarQuiz} disabled={Object.keys(respostasUsuario).length !== perguntas.length} className="w-full py-3 bg-cyan-500 text-slate-950 font-bold rounded-lg disabled:opacity-50">Finalizar Avaliação</button>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
                <div className="text-3xl font-bold text-cyan-400 mb-2">{notaFinal.toFixed(1)}/10</div>
                {notaFinal >= 7 ? (
                  <div className="mt-6">
                    <input type="text" value={nomeCidadao} onChange={(e) => setNomeCidadao(e.target.value)} placeholder="Seu nome completo" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 mb-4 text-white" />
                    <div className="flex gap-4">
                      <button onClick={salvarProgressoUsuario} className="flex-1 py-3 bg-slate-800 text-cyan-400 border border-slate-700 font-bold rounded-lg">💾 Salvar Nome Local</button>
                      <button onClick={() => setAbaAtiva('certificados')} disabled={nomeCidadao.length < 3} className="flex-1 py-3 bg-cyan-500 text-slate-950 font-bold rounded-lg">Gerar Certificado</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={limparProgresso} className="mt-4 px-6 py-2 border border-slate-700 rounded-lg">Tentar Novamente</button>
                )}
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'certificados' && (
          <div className="animate-in fade-in duration-500 w-full flex flex-col items-center justify-center print:block print:w-full">
            {(!notaFinal || notaFinal < 7 || !nomeCidadao) ? (
              <div className="text-center p-10 print:hidden">Complete o Questionário primeiro.</div>
            ) : (
              <div className="w-full max-w-5xl">
                <div className="flex justify-end mb-4 print:hidden">
                  <button onClick={baixarPDF} className="px-6 py-2 bg-green-500 text-green-950 font-bold rounded-lg">⬇️ Salvar como PDF</button>
                </div>
                <div className="bg-slate-50 p-2 rounded-sm shadow-2xl relative w-full print:shadow-none print:p-0 print:m-0 print:h-screen print:flex print:items-center print:justify-center">
                  <div className="border-4 border-slate-800 p-16 text-center relative bg-white w-full print:border-4 print:border-slate-800">
                    <div className="absolute top-0 left-0 w-32 h-32 border-t-8 border-l-8 border-cyan-700 print:block"></div>
                    <div className="absolute bottom-0 right-0 w-32 h-32 border-b-8 border-r-8 border-cyan-700 print:block"></div>
                    <div className="mb-10">
                      <h2 className="text-4xl font-serif font-bold text-slate-900 mb-2">CERTIFICADO DE CONCLUSÃO</h2>
                      <p className="text-slate-500 font-mono text-sm tracking-widest uppercase">Prefeitura Municipal de Oriximiná</p>
                    </div>
                    <div className="py-10">
                      <p className="text-xl text-slate-700 mb-4">Certificamos que</p>
                      <h1 className="text-6xl font-bold text-slate-950 mb-8 font-serif">{nomeCidadao}</h1>
                      <p className="text-xl text-slate-700 max-w-3xl mx-auto leading-relaxed">
                        Concluiu com êxito as Trilhas de Aprendizado em Cibersegurança, com nota de aprovação <strong>{notaFinal.toFixed(1)}</strong>.
                      </p>
                    </div>
                    <div className="mt-16 flex justify-between items-end border-t border-slate-300 pt-10 text-black">
                      <div className="text-left"><p className="text-sm font-bold">Data de Emissão</p><p className="font-mono text-lg">{dataAtual}</p></div>
                      <div className="text-center"><div className="w-48 h-px bg-slate-800 mb-2 mx-auto"></div><p className="text-sm font-bold">Coordenação CiberSeg</p></div>
                      <div className="text-right"><p className="text-sm font-bold">Validação</p><p className="font-mono text-lg">{hashCertificado}-PMO26</p></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {abaAtiva === 'admin' && isAdmin && (
          <div className="animate-in fade-in duration-500 print:hidden">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-purple-400 flex items-center gap-2">⚙️ Configurações Avançadas (Conectado ao Banco)</h2>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Painel Vídeos */}
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">Gerenciar Vídeos</h3>
                  <button onClick={() => setMostrandoFormVideo(!mostrandoFormVideo)} className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded">
                    {mostrandoFormVideo ? 'Cancelar' : '+ Novo Vídeo'}
                  </button>
                </div>
                {mostrandoFormVideo && (
                  <div className="mb-4 p-4 bg-slate-950 border border-slate-700 rounded-lg space-y-3">
                    <input type="text" placeholder="Título do Vídeo" value={novoVideo.titulo} onChange={e => setNovoVideo({...novoVideo, titulo: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <input type="text" placeholder="Link do YouTube" value={novoVideo.urlEmbed} onChange={e => setNovoVideo({...novoVideo, urlEmbed: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <textarea placeholder="Descrição" value={novoVideo.descricao} onChange={e => setNovoVideo({...novoVideo, descricao: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white h-20"></textarea>
                    <button onClick={salvarNovoVideo} className="w-full py-2 bg-cyan-500 text-slate-950 text-sm font-bold rounded">Salvar no PostgreSQL</button>
                  </div>
                )}
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {videos.map(vid => (
                    <div key={vid.id} className="p-3 bg-slate-950 border border-slate-800 rounded flex justify-between items-center">
                      <span className="text-sm text-slate-300 truncate pr-4">{vid.titulo}</span>
                      <button onClick={() => excluirVideo(vid.id)} className="text-red-400 text-xs hover:text-red-300">Excluir do Banco</button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Painel Perguntas */}
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">Gerenciar Questionário</h3>
                  <button onClick={() => setMostrandoFormPergunta(!mostrandoFormPergunta)} className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded">
                    {mostrandoFormPergunta ? 'Cancelar' : '+ Nova Pergunta'}
                  </button>
                </div>
                {mostrandoFormPergunta && (
                  <div className="mb-4 p-4 bg-slate-950 border border-slate-700 rounded-lg space-y-3">
                    <input type="text" placeholder="Título da Pergunta" value={novaPergunta.texto} onChange={e => setNovaPergunta({...novaPergunta, texto: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <input type="text" placeholder="Alternativa A" value={novaPergunta.alt0} onChange={e => setNovaPergunta({...novaPergunta, alt0: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <input type="text" placeholder="Alternativa B" value={novaPergunta.alt1} onChange={e => setNovaPergunta({...novaPergunta, alt1: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <input type="text" placeholder="Alternativa C" value={novaPergunta.alt2} onChange={e => setNovaPergunta({...novaPergunta, alt2: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <input type="text" placeholder="Alternativa D" value={novaPergunta.alt3} onChange={e => setNovaPergunta({...novaPergunta, alt3: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white" />
                    <select value={novaPergunta.correta} onChange={e => setNovaPergunta({...novaPergunta, correta: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white">
                      <option value={0}>Alternativa A é a correta</option><option value={1}>Alternativa B é a correta</option>
                      <option value={2}>Alternativa C é a correta</option><option value={3}>Alternativa D é a correta</option>
                    </select>
                    <button onClick={salvarNovaPergunta} className="w-full py-2 bg-cyan-500 text-slate-950 text-sm font-bold rounded">Salvar no PostgreSQL</button>
                  </div>
                )}
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {perguntas.map(perg => (
                    <div key={perg.id} className="p-3 bg-slate-950 border border-slate-800 rounded flex justify-between items-center">
                      <span className="text-sm text-slate-300 truncate pr-4">{perg.texto}</span>
                      <button onClick={() => excluirPergunta(perg.id)} className="text-red-400 text-xs hover:text-red-300">Excluir do Banco</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {videoAtivo && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex justify-between">
              <h3 className="font-bold text-white text-base">{videoAtivo.titulo}</h3>
              <button onClick={() => setVideoAtivo(null)} className="text-slate-400 hover:text-white text-sm">✕ Fechar</button>
            </div>
            <div className="aspect-video bg-black">
              <iframe className="w-full h-full" src={videoAtivo.urlEmbed} title={videoAtivo.titulo} allowFullScreen />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App