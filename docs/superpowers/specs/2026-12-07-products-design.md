# Products page and product dialog

**Why:** the log can only add a product by name, and `/products` in the nav leads nowhere. The product checker and verdict list will need real product data (ingredients above all), so the schema and the way products get into it come first. The card's look will change later; the systems under it should not need to.

**Goals**
- `/products` lists the active products as cards, built on the existing card design, with real data.
- One dialog adds and edits a product. It opens from the Products page, from a card, and from "Add product" in the daily log, where a product added this way is also ticked for today.
- Every field except the name is optional. Name, brand, type and photo are on top; size, ingredients, ingredient source, barcode and notes sit in a collapsed "More details" section.
- A product can be removed from the list (archived), so old log entries keep pointing at it.

**Non-goals:** ingredient flags (need the profile), adding prices to sightings, barcode scanning, restoring archived products.

**Anti-goals:** a dialog that slows down logging; invented data shown as if it were real outside the `/product-card` sandbox.

**Approaches considered**
- Inline name field in the log, plus a separate page form (rejected: two ways to add, and the log gets no details).
- One shared dialog used everywhere (chosen).

**Decisions**
- Photo: stored on the product as a small JPEG data URL (longest side 800 px), so backups stay plain JSON. A placeholder shows where there is no photo. (User: keep the photo, as a placeholder.)
- Ingredients: pasted label text, split on commas and new lines; a comma before a digit stays, as in "1,2-Hexanediol".
- Names must be unique among active products, and "None"/"No" are refused because the log uses them as answers. Barcodes stay unique, as the database already requires.
- Products added through the dialog are saved as verified, since the user typed them.
- `/product-card` stays as a sandbox for card design tweaks, using a placeholder product.
