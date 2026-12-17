export type ExpenseType = "fixed" | "punctual";
export type JarColor = "rose" | "sage" | "ivory";
type BillCore = {id?: string; name: string; cents: number; type?: ExpenseType};
export type Bill = BillCore & ({planId?: undefined} | {planId: string; part: number; parts: number; total: number});
export interface Deposit { id: string; cents: number }
export interface Jar { id: string; name: string; goal: number; color: JarColor }
export interface Month { income: number; free: number; bills: Bill[]; deposits: Deposit[] }
export type Months = Record<string, Month | undefined>;
export interface Budget { months: Months; jars: Jar[]; sound: boolean }
export interface Installment { month: string; cents: number }
export interface PaymentGroup { name: string; cents: number; type: ExpenseType }
