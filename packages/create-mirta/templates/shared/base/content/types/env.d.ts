declare global {
  namespace NodeJS {
    // Объявите здесь свои переменные окружения
    // и добавьте им аннотацию в формате JSDoc.
    interface ProcessEnv {
      /** Пример зарегистрированной переменной. */
      APP_NAME?: string;
    }
  }
}

export { };
