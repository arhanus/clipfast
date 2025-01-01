import fs from "fs";
import OpenAI from "openai";

const openai = new OpenAI({apiKey:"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"});

try {
    const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream("./public/ses.mp3"),
        model: "whisper-1",
        response_format: "text",
    });
    console.log(transcription.text);
} catch (error) {
    console.error("Bir hata oluştu:", error.message);
    console.error("Hata detayı:", error);
}