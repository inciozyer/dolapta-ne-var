export type Difficulty = 'Kolay' | 'Orta' | 'Zor';
export type RecipeCategory = 'Yemek' | 'Tatlı' | 'İçecek';

export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  /** İsteğe bağlı malzemeler uyum yüzdesini düşürmez. */
  optional?: boolean;
}

export interface RecipeStep {
  instruction: string;
  timerSeconds?: number;
}

export interface Recipe {
  id: string;
  title: string;
  /** Görsel yoksa (veya yüklenemezse) emoji gösterilir. */
  image?: string;
  emoji?: string;
  /** Doodle çizim adı ve arka plan rengi (yoksa tabloya bakılır). */
  icon?: string;
  tint?: string;
  /** Yemek / Tatlı / İçecek (verilmezse Yemek). */
  category?: RecipeCategory;
  /** Dikkat edilmesi gereken püf noktaları. */
  tips?: string[];
  /** Kullanıcının uygulama içinde eklediği tarif. */
  userCreated?: boolean;
  prepTimeMinutes: number;
  baseServings: number;
  difficulty: Difficulty;
  ingredients: Ingredient[];
  steps: RecipeStep[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  checked: boolean;
}

export interface RecipeMatch {
  recipe: Recipe;
  matched: Ingredient[];
  missing: Ingredient[];
  percentage: number;
}

export type Tab = 'pantry' | 'shopping' | 'favorites';

/** Tarayıcı geçmişinde (history.state) tutulan ekran durumu. */
export interface ViewState {
  recipeId: string | null;
  cooking: boolean;
  /** Malzeme sihirbazı açıksa hangi adımda olduğu; kapalıysa null. */
  wizardStep: number | null;
  /** Tarif düzenleyici açıksa: 'new' ya da düzenlenen tarifin id'si. */
  editorId: string | null;
}

export interface ToastData {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
