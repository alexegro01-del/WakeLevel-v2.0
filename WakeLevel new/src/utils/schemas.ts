/**
 * JSON Schema definitions for WakeLevel data structures
 */

export const TRICK_JSON_SCHEMA = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Trick",
  "description": "Схема единицы вейкборд-трюка в каталоге WakeLevel",
  "type": "object",
  "required": [
    "id",
    "titleRu",
    "titleEn",
    "category",
    "subcategory",
    "difficulty",
    "points",
    "stance",
    "steps",
    "commonMistakes",
    "safetyTips",
    "videoUrl"
  ],
  "properties": {
    "id": {
      "type": "string",
      "description": "Уникальный идентификатор трюка (slug)"
    },
    "titleRu": {
      "type": "string",
      "description": "Название трюка на русском языке"
    },
    "titleEn": {
      "type": "string",
      "description": "Оригинальное английское название трюка"
    },
    "category": {
      "type": "string",
      "enum": ["surface", "kicker", "obstacles", "cable_flat"],
      "description": "Категория трюка (по воде, трамплин, фигуры, эйр-трюки с зарезки)"
    },
    "subcategory": {
      "type": "string",
      "description": "Подкатегория (например, Инверты, Вращения, Прессы, Рэйли)"
    },
    "difficulty": {
      "type": "integer",
      "minimum": 1,
      "maximum": 10,
      "description": "Сложность трюка по шкале от 1 до 10"
    },
    "points": {
      "type": "integer",
      "description": "Базовая ценность трюка в очках WakeLevel"
    },
    "stance": {
      "type": "string",
      "enum": ["heelside", "toeside", "both"],
      "description": "Стойка / зарезка (Heelside или Toeside)"
    },
    "grab": {
      "type": ["string", "null"],
      "description": "Тип хвата доски в воздухе (Indy, Mute, Melon, Tail, Nose и др.)"
    },
    "prerequisites": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Массив ID базах трюков, необходимых для изучения"
    },
    "description": {
      "type": "string",
      "description": "Краткое описание трюка"
    },
    "steps": {
      "type": "object",
      "required": ["approach", "cut", "pop", "air", "landing"],
      "properties": {
        "approach": { "type": "string", "description": "Подход и линия движения" },
        "cut": { "type": "string", "description": "Зарезка и натяжение фала" },
        "pop": { "type": "string", "description": "Толчок и взлет" },
        "air": { "type": "string", "description": "Движение в воздухе и вращение" },
        "landing": { "type": "string", "description": "Приводнение и уход" }
      }
    },
    "commonMistakes": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Частые ошибки райдеров"
    },
    "safetyTips": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Советы по безопасности при обучении"
    },
    "videoUrl": {
      "type": "string",
      "description": "Ссылка на обучающее видео или ID YouTube"
    }
  }
};

export const USER_PROFILE_JSON_SCHEMA = {
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "UserProfile",
  "description": "Схема профиля пользователя и сохраненного прогресса WakeLevel",
  "type": "object",
  "required": [
    "id",
    "name",
    "email",
    "stance",
    "trickStatuses",
    "sessionLogs",
    "createdAt"
  ],
  "properties": {
    "id": {
      "type": "string",
      "description": "Идентификатор райдера в системе"
    },
    "name": {
      "type": "string",
      "description": "Имя или никнейм райдера"
    },
    "email": {
      "type": "string",
      "format": "email",
      "description": "Электронная почта пользователя"
    },
    "avatar": {
      "type": "string",
      "description": "URL или иконка аватара"
    },
    "stance": {
      "type": "string",
      "enum": ["regular", "goofy"],
      "description": "Основная стойка райдера (Regular - левая нога впереди, Goofy - правая)"
    },
    "cablePark": {
      "type": "string",
      "description": "Домашний вейк-парк или спот"
    },
    "trickStatuses": {
      "type": "object",
      "additionalProperties": {
        "type": "string",
        "enum": ["not_started", "learning", "landed", "mastered"]
      },
      "description": "Словарь статусов трюков: ID трюка -> статус выполнения"
    },
    "customNotes": {
      "type": "object",
      "additionalProperties": {
        "type": "string"
      },
      "description": "Персональные заметки райдера по трюкам"
    },
    "sessionLogs": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "date", "parkName", "durationMinutes", "landedTrickIds"],
        "properties": {
          "id": { "type": "string" },
          "date": { "type": "string", "format": "date" },
          "parkName": { "type": "string" },
          "durationMinutes": { "type": "integer" },
          "landedTrickIds": {
            "type": "array",
            "items": { "type": "string" }
          },
          "notes": { "type": "string" }
        }
      },
      "description": "История тренировочных сессий на воде"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
};
