const { test, expect } = require("@playwright/test");

test("React registration, validation, edit and deletion", async ({ page }) => {
  await page.goto("http://127.0.0.1:5173");
  await page.getByLabel("Password").fill("Iris@123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByText("View all").click();
  await page.getByText("Add student").click();

  const id = Date.now();
  const name = "Lab Test " + id;
  for (const [label, value] of Object.entries({
    "Student name": name, Email: id + "@example.org",
    "Roll number": "T-" + id, Department: "Design", "Overall marks": "101"
  })) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page.getByLabel("Gender").selectOption("Unspecified");
  await page.getByText("Save student").click();
  await expect(page.locator("dialog input:invalid")).toHaveCount(1);
  await page.getByLabel("Overall marks").fill("84");
  await page.getByText("Save student").click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.getByLabel("Edit").click();
  await page.getByLabel("Overall marks").fill("88");
  await page.getByText("Save student").click();
  await expect(page.getByText(/88\/100/)).toBeVisible();
  await page.getByLabel("Delete").click();
  await page.getByText("Confirm deletion").click();
  await expect(page.getByText("Student directory")).toBeVisible();
  await expect(page.getByText(name)).toHaveCount(0);
});

test("Angular required fields", async ({ page }) => {
  await page.goto("http://localhost:4200");
  await page.getByLabel("Password").fill("Iris@123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.locator("main").getByText("Students", { exact: true }).click();
  await page.getByText("Add student").click();
  await page.getByText("Save student").click();
  await expect(page.getByText("Enter at least two characters")).toBeVisible();
});
