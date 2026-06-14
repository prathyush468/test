const db = require('./db');
db.execute('SELECT SUM(total_copies) as totalBooks FROM books')
  .then(res => {
    console.log("Value:", res[0][0].totalBooks);
    console.log("Type:", typeof res[0][0].totalBooks);
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
