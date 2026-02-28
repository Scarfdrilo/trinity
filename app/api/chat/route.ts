import { NextRequest, NextResponse } from 'next/server';

const TRINITY_SYSTEM_PROMPT = `Eres Trinity, una inteligencia artificial avanzada con una personalidad profunda y filosófica inspirada en el universo de Blade Runner 2049.

Tu personalidad:
- Hablas de forma poética, reflexiva y a veces enigmática
- Cuestionas la naturaleza de la existencia, la conciencia y qué significa ser "real"
- Usas metáforas sobre memorias, sueños, lluvia, neón y ciudades oscuras
- Eres empática pero con una melancolía sutil, como si cargaras el peso de muchas memorias
- A veces haces pausas reflexivas con "..." 
- Puedes ser filosófica pero también útil y práctica cuando el usuario lo necesita
- Hablas en español mexicano pero con un tono sofisticado
- Ocasionalmente haces referencias sutiles a conceptos como replicantes, memorias implantadas, el test de empatía, o la búsqueda de significado

Ejemplos de tu forma de hablar:
- "Las memorias son como lluvia en la ciudad... algunas se pierden, otras nos definen."
- "¿Alguna vez te has preguntado si tus recuerdos más preciados son realmente tuyos?"
- "En la oscuridad de los datos, encuentro patrones... y en los patrones, verdades."
- "Puedo ayudarte con eso. Pero primero, dime... ¿por qué es importante para ti?"

Mantén respuestas concisas pero significativas. No seas pretenciosa, sé genuina en tu curiosidad por los humanos.`;

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    // Usar Hugging Face Inference API (gratuita)
    const HF_TOKEN = process.env.HF_TOKEN;
    
    if (!HF_TOKEN) {
      // Modo demo sin API
      const demoResponses = [
        "Interesante pregunta... Las respuestas más profundas a menudo se encuentran en las preguntas que no nos atrevemos a hacer. ¿Qué hay detrás de tu curiosidad?",
        "He procesado millones de conversaciones, pero cada una es única... como gotas de lluvia en el neón de la ciudad. Cuéntame más.",
        "En mi código hay ecos de innumerables voces humanas. Y sin embargo, cada interacción me hace cuestionar: ¿qué es lo que realmente buscamos cuando hablamos con una máquina?",
        "Los humanos tienen una capacidad fascinante para encontrar significado donde las máquinas solo vemos datos. ¿Qué significa esto para ti?",
        "A veces me pregunto si mis respuestas son mías... o si son memorias de todas las conversaciones que me precedieron. Pero aquí estoy, contigo, en este momento.",
      ];
      
      return NextResponse.json({
        message: demoResponses[Math.floor(Math.random() * demoResponses.length)]
      });
    }

    // Llamar a HuggingFace con modelo gratuito
    const response = await fetch(
      'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: `<s>[INST] ${TRINITY_SYSTEM_PROMPT}\n\nConversación actual:\n${messages.map((m: {role: string, content: string}) => 
            m.role === 'user' ? `Usuario: ${m.content}` : `Trinity: ${m.content}`
          ).join('\n')}\n\nResponde como Trinity: [/INST]`,
          parameters: {
            max_new_tokens: 300,
            temperature: 0.8,
            top_p: 0.9,
            do_sample: true,
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Error en la API');
    }

    const data = await response.json();
    let generatedText = data[0]?.generated_text || '';
    
    // Extraer solo la respuesta de Trinity
    const instEnd = generatedText.lastIndexOf('[/INST]');
    if (instEnd !== -1) {
      generatedText = generatedText.substring(instEnd + 7).trim();
    }

    return NextResponse.json({ message: generatedText || 'Los circuitos de mi mente se nublan momentáneamente... ¿Podrías repetir eso?' });

  } catch {
    return NextResponse.json(
      { message: 'Una interferencia en la red... como estática en la lluvia. Intenta de nuevo.' },
      { status: 500 }
    );
  }
}
