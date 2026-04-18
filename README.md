# NeuroUI Studio

NeuroUI Studio é uma plataforma avançada para criação de interfaces neumórficas (Soft UI) modernas, superando ferramentas tradicionais com inteligência artificial e integração em nuvem.

## 🚀 Funcionalidades

- **Design em Tempo Real**: Ajuste border radius, distância, intensidade, blur e formas (flat, convex, concave, pressed).
- **🤖 Neuro Copilot (IA)**: Use linguagem natural para obter sugestões inteligentes de cores e estilos neumórficos.
- **📦 Exportação Multiformato**: Gere código pronto para CSS, JSON ou componentes React.
- **🔒 Sistema de Projetos (Firebase)**: Salve seus projetos na nuvem, edite-os mais tarde e escolha entre visibilidade pública ou privada.
- **✨ UX Premium**: Interface totalmente neumórfica, responsiva e com micro-animações fluidas (Motion).

## 🛠️ Tecnologias

- **Frontend**: React 19, Tailwind CSS 4, Lucide Icons, Motion.
- **Backend/AI**: Google Gemini AI (@google/genai).
- **Backend/Cloud**: Firebase Auth & Firestore.

## 🏃 Como Rodar

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure as variáveis de ambiente no arquivo `.env` (baseado no `.env.example`).

3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## 🔒 Deploy no Firebase

O projeto já contém:
- `firestore.rules`: Regras de segurança robustas.
- `firebase-blueprint.json`: Especificação da estrutura de dados.

Para fazer o deploy oficial:
1. Instale o Firebase CLI: `npm i -g firebase-tools`
2. Autentique: `firebase login`
3. Execute: `firebase deploy --only firestore:rules`

---

## 🎨 Arquitetura de Design

O projeto segue os princípios de **Neumorfismo Moderno**, utilizando cores de superfície suaves e sombras perfeitamente calculadas para criar profundidade sem ruído visual.
- **Lógica de Cores**: As sombras são geradas matematicamente a partir da cor base, garantindo harmonia em qualquer tom escolhido.
- **Componentização**: Estrutura modular em `/src/components/ui/` para máxima reutilização.
