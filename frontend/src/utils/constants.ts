export const LANGUAGES = {
  python: { id: "python", name: "Python", icon: "🐍", extension: "py" },
  cpp: { id: "cpp", name: "C++", icon: "⚙️", extension: "cpp" },
  java: { id: "java", name: "Java", icon: "☕", extension: "java" },
} as const;

/* Derived language types */
export type LanguageId = keyof typeof LANGUAGES;
export type Language = (typeof LANGUAGES)[LanguageId];

export const SUBMISSION_STATES = {
  IDLE: "idle",
  QUEUED: "queued",
  RUNNING: "running",
  COMPLETED: "completed",
  ERROR: "error",
} as const;

/* Derived submission state type */
export type SubmissionStatus =
  (typeof SUBMISSION_STATES)[keyof typeof SUBMISSION_STATES];

export const DEFAULT_LANGUAGE: LanguageId = "python";

export const DEFAULT_CODE_SNIPPETS: Record<LanguageId, string> = {
  python: `# Python Example
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

for i in range(10):
    print(fibonacci(i))`,

  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello from C++" << endl;
    return 0;
}`,

  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java");
    }
}`,
};

export const POLLING_CONFIG = {
  INTERVAL: 2000, // 2 seconds
  MAX_TIMEOUT: 30000, // 30 seconds
  BACKOFF_MULTIPLIER: 1.5,
} as const;

export type PollingConfig = typeof POLLING_CONFIG;