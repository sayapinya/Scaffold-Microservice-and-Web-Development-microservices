export interface MockProduct {
	productId: string;
	name: string;
	price: number;
	unit: string;
}

export const mockCatalog: MockProduct[] = [
	{ productId: 'notebook-01', name: 'สมุด', price: 129, unit: 'เล่ม' },
	{ productId: 'pen-01', name: 'ปากกา', price: 45, unit: 'ด้าม' },
	{ productId: 'bag-01', name: 'กระเป๋าผ้า', price: 299, unit: 'ใบ' }
];

export function findMockProduct(productId: string): MockProduct | undefined {
	return mockCatalog.find((item) => item.productId === productId);
}