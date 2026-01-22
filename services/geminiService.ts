import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { MathQuestion, StoryChallenge, VocabQuestion, GeoQuestion, OnlineSafetyQuestion, Language, Difficulty, MazeData } from '../types';
import { translations } from "../language/translations";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getGradeLevelText = (grade: number, lang: Language): string => {
  const gradeKey = `grade${grade}` as keyof typeof translations.en;
  return translations[lang][gradeKey] || `${grade}th-grade`;
}

const getLanguageName = (lang: Language) => {
    if (lang === 'he') return 'Hebrew';
    if (lang === 'ar') return 'Arabic';
    return 'English';
}

export const generateAvatar = async (prompt: string, styleId: string, lang: Language): Promise<string> => {
  const languageName = getLanguageName(lang);
  
  let stylePrompt = 'cartoon';
  switch (styleId) {
      case 'pixel_art': stylePrompt = 'pixel art'; break;
      case 'sketch': stylePrompt = 'pencil sketch'; break;
      case 'origami': stylePrompt = 'origami'; break;
      case 'clay': stylePrompt = 'claymation'; break;
      case '3d': stylePrompt = '3D rendered'; break;
      default: stylePrompt = 'cartoon';
  }
  
  const fullPrompt = `Create a simple, friendly, ${stylePrompt} avatar of a ${prompt}. The avatar should be on a plain, solid, light-colored background, suitable for a circular profile picture. Do not include any text. The style should be ${stylePrompt} and kid-friendly. Generate the description in ${languageName} if needed.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: fullPrompt }],
      },
      config: {
          responseModalities: [Modality.IMAGE],
      },
    });
    
    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts;

    if (!parts) {
        if (candidate?.finishReason) {
             console.warn(`Avatar generation blocked: ${candidate.finishReason}`);
             throw new Error(`Generation blocked: ${candidate.finishReason}`);
        }
        throw new Error("No content generated.");
    }
    
    for (const part of parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    throw new Error("No image data found in response.");

  } catch (error) {
    console.error("Error generating avatar:", error);
    if (error instanceof Error && (error.message.includes("blocked") || error.message.includes("SAFETY"))) {
        throw new Error("Image generation blocked by safety filters. Please try a different prompt.");
    }
    throw new Error("Failed to generate avatar. Please try a different prompt.");
  }
};

export const generateMaze = async (difficulty: Difficulty): Promise<MazeData> => {
  const size = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 12 : 16;
  const minSparks = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 6 : 10;
  
  const prompt = `
    Generate a solvable maze.
    - The maze must be a grid of ${size} by ${size}.
    - Use 'W' for walls.
    - Use ' ' (a single space) for open paths.
    - Use 'P' for the player's single starting position.
    - Use 'S' for sparks to collect. There must be at least ${minSparks} sparks.
    - The maze must be solvable, meaning all sparks ('S') and paths (' ') are reachable from the player's start ('P').
    - The outermost border of the maze must be solid walls ('W').
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            maze: {
              type: Type.ARRAY,
              description: `A ${size}x${size} 2D array representing the maze.`,
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                  description: "A single character: 'W', ' ', 'P', or 'S'."
                }
              }
            }
          },
          required: ['maze']
        },
      },
    });

    const parsed = JSON.parse(response.text);
    const mazeData = parsed.maze;

    if (!Array.isArray(mazeData) || mazeData.length !== size || mazeData.some(row => !Array.isArray(row) || row.length !== size)) {
      throw new Error("AI returned a malformed maze structure.");
    }
    return mazeData;
  } catch (error) {
    console.error("Error generating maze:", error);
    throw new Error("Failed to generate the maze. Please try again.");
  }
};


export const generateMathQuestions = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<MathQuestion[]> => {
  const gradeText = getGradeLevelText(grade, lang);
  const languageName = getLanguageName(lang);
  const prompt = `Generate ${count} math word problems appropriate for a ${gradeText} student at a ${difficulty} difficulty level. Problems should cover basic arithmetic (addition, subtraction, multiplication, division). The answer must be a single number. Generate the response entirely in ${languageName}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  problem: { type: Type.STRING },
                  answer: { type: Type.NUMBER },
                },
                required: ["problem", "answer"],
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text);
    return parsed.questions;
  } catch (error) {
    console.error("Error generating math questions:", error);
    throw new Error("Failed to generate math questions. Please try again.");
  }
};

export const generateStoryChallenges = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<StoryChallenge[]> => {
    const gradeText = getGradeLevelText(grade, lang);
    const languageName = getLanguageName(lang);
    const prompt = `Create ${count} very short stories (2-3 sentences each) suitable for a ${gradeText} student at a ${difficulty} difficulty level. For each story, provide a single, age-appropriate vocabulary word from the story that the student should spell. Generate the response entirely in ${languageName}.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        challenges: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    story: { type: Type.STRING, description: "The short story." },
                                    wordToSpell: { type: Type.STRING, description: "A single word from the story to be spelled." },
                                },
                                required: ["story", "wordToSpell"],
                            }
                        }
                    },
                    required: ["challenges"]
                },
            },
        });
        const parsed = JSON.parse(response.text);
        return parsed.challenges;
    } catch (error) {
        console.error("Error generating story challenges:", error);
        throw new Error("Failed to generate a story. Please try again.");
    }
};

export const generateVocabQuestions = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<VocabQuestion[]> => {
    const gradeText = getGradeLevelText(grade, lang);
    const languageName = getLanguageName(lang);
    const prompt = `Generate ${count} multiple-choice vocabulary questions for a ${gradeText} student at a ${difficulty} difficulty level. For each, provide a word and four options where one is the correct definition. Generate the response entirely in ${languageName}.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    word: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    correctAnswer: { type: Type.STRING, description: "The correct definition from the options array." },
                                },
                                required: ["word", "options", "correctAnswer"],
                            }
                        }
                    },
                    required: ["questions"]
                },
            },
        });
        const result = JSON.parse(response.text);
        // Basic validation
        if(result.questions.some((q: VocabQuestion) => q.options.length !== 4)) {
             throw new Error("AI returned incorrect number of options.");
        }
        return result.questions;
    } catch (error) {
        console.error("Error generating vocab questions:", error);
        throw new Error("Failed to generate vocabulary questions. Please try again.");
    }
};

export const generateGeoQuestions = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<GeoQuestion[]> => {
    const gradeText = getGradeLevelText(grade, lang);
    const languageName = getLanguageName(lang);
    const prompt = `Generate ${count} simple, multiple-choice geography questions suitable for a ${gradeText} student at a ${difficulty} difficulty level (e.g., capitals, famous landmarks, continents). For each, provide the question, four answer options, and the correct answer. Generate the response entirely in ${languageName}.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    answer: { type: Type.STRING, description: "The correct answer from the options array." },
                                },
                                required: ["question", "options", "answer"],
                            }
                        }
                    },
                    required: ["questions"]
                },
            },
        });
        const result = JSON.parse(response.text);
        if(result.questions.some((q: GeoQuestion) => q.options.length !== 4)) {
             throw new Error("AI returned incorrect number of options.");
        }
        return result.questions;
    } catch (error) {
        console.error("Error generating geography questions:", error);
        throw new Error("Failed to generate geography questions. Please try again.");
    }
};

export const generateOnlineSafetyQuestions = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<OnlineSafetyQuestion[]> => {
    const gradeText = getGradeLevelText(grade, lang);
    const languageName = getLanguageName(lang);
    const prompt = `Generate ${count} multiple-choice questions about online safety for a ${gradeText} student at a ${difficulty} difficulty level. Topics should include sharing personal information online, creating strong passwords, identifying phishing attempts, and cyberbullying. Provide a question, four options, and the correct answer. Generate the response entirely in ${languageName}.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    answer: { type: Type.STRING, description: "The correct answer from the options array." },
                                },
                                required: ["question", "options", "answer"],
                            }
                        }
                    },
                    required: ["questions"]
                },
            },
        });
        const result = JSON.parse(response.text);
        if(result.questions.some((q: OnlineSafetyQuestion) => q.options.length !== 4)) {
             throw new Error("AI returned incorrect number of options.");
        }
        return result.questions;
    } catch (error) {
        console.error("Error generating online safety questions:", error);
        throw new Error("Failed to generate online safety questions. Please try again.");
    }
};

export const generateCyberSleuthQuestions = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<OnlineSafetyQuestion[]> => {
    const gradeText = getGradeLevelText(grade, lang);
    const languageName = getLanguageName(lang);
    const prompt = `Generate ${count} multiple-choice questions about online safety specifically for computer users, for a ${gradeText} student at a ${difficulty} difficulty level. Topics should include identifying phishing emails, understanding malware (viruses, spyware), safe software downloading practices, and social engineering on desktop platforms. Provide a scenario-based question, four options, and the correct answer. Generate the response entirely in ${languageName}.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    answer: { type: Type.STRING, description: "The correct answer from the options array." },
                                },
                                required: ["question", "options", "answer"],
                            }
                        }
                    },
                    required: ["questions"]
                },
            },
        });
        const result = JSON.parse(response.text);
        if(result.questions.some((q: OnlineSafetyQuestion) => q.options.length !== 4)) {
             throw new Error("AI returned incorrect number of options.");
        }
        return result.questions;
    } catch (error) {
        console.error("Error generating cyber sleuth questions:", error);
        throw new Error("Failed to generate cyber sleuth questions. Please try again.");
    }
};

export const generatePrivacyProtectorQuestions = async (grade: number, count: number, difficulty: Difficulty, lang: Language): Promise<OnlineSafetyQuestion[]> => {
    const gradeText = getGradeLevelText(grade, lang);
    const languageName = getLanguageName(lang);
    const prompt = `Generate ${count} multiple-choice questions about data privacy for computer users, for a ${gradeText} student at a ${difficulty} difficulty level. Topics should include understanding digital footprints, managing social media privacy settings, recognizing online scams (e.g., fake giveaways), and the importance of not sharing personal information. Provide a scenario-based question, four options, and the correct answer. Generate the response entirely in ${languageName}.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    answer: { type: Type.STRING, description: "The correct answer from the options array." },
                                },
                                required: ["question", "options", "answer"],
                            }
                        }
                    },
                    required: ["questions"]
                },
            },
        });
        const result = JSON.parse(response.text);
        if(result.questions.some((q: OnlineSafetyQuestion) => q.options.length !== 4)) {
             throw new Error("AI returned incorrect number of options.");
        }
        return result.questions;
    } catch (error) {
        console.error("Error generating privacy protector questions:", error);
        throw new Error("Failed to generate privacy protector questions. Please try again.");
    }
};