import base64


class รหัสข้อความ:
    def __init__(self, กุญแจ: str):
        if not กุญแจ:
            raise ValueError("กรุณาระบุกุญแจที่ไม่เป็นค่าว่าง")
        self.กุญแจ = กุญแจ.encode("utf-8")

    def เข้ารหัส(self, ข้อความ: str) -> str:
        ข้อมูล = ข้อความ.encode("utf-8")
        ข้อมูลที่เข้ารหัส = bytes(
            ไบต์ ^ self.กุญแจ[ตำแหน่ง % len(self.กุญแจ)]
            for ตำแหน่ง, ไบต์ in enumerate(ข้อมูล)
        )
        return base64.b64encode(ข้อมูลที่เข้ารหัส).decode("ascii")

    def ถอดรหัส(self, ข้อความเข้ารหัส: str) -> str:
        ข้อมูลที่เข้ารหัส = base64.b64decode(ข้อความเข้ารหัส, validate=True)
        ข้อมูลต้นฉบับ = bytes(
            ไบต์ ^ self.กุญแจ[ตำแหน่ง % len(self.กุญแจ)]
            for ตำแหน่ง, ไบต์ in enumerate(ข้อมูลที่เข้ารหัส)
        )
        return ข้อมูลต้นฉบับ.decode("utf-8")


def main():
    print("=== โปรแกรมเข้ารหัสข้อความ ===")
    print("1. เข้ารหัส")
    print("2. ถอดรหัส")

    ตัวเลือก = input("เลือกเมนู (1 หรือ 2): ").strip()
    if ตัวเลือก not in ("1", "2"):
        print("กรุณาเลือก 1 หรือ 2")
        return

    กุญแจ = input("ใส่กุญแจ: ")
    if not กุญแจ:
        print("กรุณาใส่กุญแจ")
        return

    ข้อความ = input("ใส่ข้อความ: ")
    รหัส = รหัสข้อความ(กุญแจ)

    try:
        if ตัวเลือก == "1":
            ผลลัพธ์ = รหัส.เข้ารหัส(ข้อความ)
            print(f"ข้อความที่เข้ารหัสแล้ว: {ผลลัพธ์}")
        else:
            ผลลัพธ์ = รหัส.ถอดรหัส(ข้อความ)
            print(f"ข้อความที่ถอดรหัสแล้ว: {ผลลัพธ์}")
    except ValueError:
        print("ถอดรหัสไม่สำเร็จ กรุณาตรวจสอบข้อความและกุญแจ")


if __name__ == "__main__":
    main()
