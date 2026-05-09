/**
 * Class untuk merepresentasikan data barang
 */
export class Barang {
  constructor(
    public id: string,
    public nama: string,
    public harga: number,
    public kategori: string,
    public gambar?: string,
    public deskripsi?: string
  ) {
    if (harga < 0) {
      throw new Error('Harga tidak boleh negatif');
    }
  }
}

export class Transaksi {
  private items: { barang: Barang; jumlah: number }[] = [];

  tambahBarang(barang: Barang, jumlah: number) {
    if (barang.harga < 0 || jumlah < 0) {
      throw new Error('Nilai tidak boleh negatif');
    }

    this.items.push({ barang, jumlah });
  }

  hitungTotal() {
    return this.items.reduce(
      (total, item) => total + item.barang.harga * item.jumlah,
      0
    );
  }

  tampilkanStruk() {
    return {
      id: `TRX-${Date.now()}`,
      tanggal: new Date(),
      items: this.items.map((item) => ({
        nama: item.barang.nama,
        harga: item.barang.harga,
        jumlah: item.jumlah,
        subtotal: item.barang.harga * item.jumlah,
      })),
      total: this.hitungTotal(),
    };
  }

  getItems() {
    return this.items;
  }
}