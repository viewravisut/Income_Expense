export type Transaction = {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: string;
};

export type Profile = {
  id: string;
  name: string;
};
