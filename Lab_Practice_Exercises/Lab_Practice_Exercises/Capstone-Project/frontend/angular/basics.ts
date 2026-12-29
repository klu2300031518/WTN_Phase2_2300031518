interface Printable {
  describe(): string;
}
class Student implements Printable {
  constructor(
    public id: number,
    public name: string,
    public marks: number,
  ) {}
  describe() {
    return (
      this.id + " · " + this.name + " · " + (this.marks >= 40 ? "Pass" : "Fail")
    );
  }
}
class Scholar extends Student {
  override describe() {
    return super.describe() + " · Scholar";
  }
}
const students: Student[] = [
  new Student(1, "Maya", 76),
  new Scholar(2, "Ravi", 95),
  new Student(3, "Kim", 38),
];
function printRoster(items: Student[]): void {
  for (const item of items) console.log(item.describe());
}
printRoster(students);
