const fs = require('fs');
const tools = JSON.parse(fs.readFileSync('tools.json', 'utf8'));

Object.values(tools).forEach(tool => {
  const t = tool.title;
  const c = tool.cat;
  const desc = tool.desc;
  
  const p1 = `Welcome to the ${t}, a powerful and privacy-friendly utility designed to simplify your digital workflow. Whether you are a professional, a student, or simply someone looking to perform quick tasks, this tool offers an intuitive and responsive interface that runs directly within your web browser. ${desc} Unlike traditional software that requires installation or cloud-based services that demand you to upload your personal files to external servers, the ${t} processes everything locally. This means your data never leaves your device, ensuring complete privacy, zero wait times for server uploads, and improved security. From small everyday tasks to more complex operations, this utility is engineered to handle your needs efficiently and flawlessly.`;
  
  const p2 = `You might wonder why you should use the ${t} over other available options. The answer lies in its simplicity and speed. When dealing with ${c.toLowerCase()} files or data, security is often a primary concern, especially if you are handling sensitive or confidential information. By leveraging modern web technologies and local browser APIs, this tool guarantees that your information remains strictly on your computer. Furthermore, there are no hidden fees, no required user registrations, and no intrusive popups that interrupt your experience. It is completely free to use without limits. You can bookmark this page and return to it whenever you need a reliable offline-capable solution.`;
  
  const p3 = `How exactly does the ${t} work? It is quite straightforward. Simply interact with the minimalist interface above, which has been designed with user experience in mind. You can effortlessly upload your files or enter your data, adjust the provided settings according to your specific requirements, and execute the action. Behind the scenes, the browser utilizes optimized JavaScript algorithms to process your request in real-time. Once the processing is complete, your results are instantly available for download or immediate use. We have built this utility to be fully compatible with major web browsers on both desktop and mobile devices, ensuring you have access to essential tools wherever you go.`;

  tool.content = `
    <h3>What is the ${t}?</h3>
    <p>${p1}</p>
    <h3>Why you should use it</h3>
    <p>${p2}</p>
    <h3>How it works</h3>
    <p>${p3}</p>
  `;
});

fs.writeFileSync('tools.json', JSON.stringify(tools, null, 2));
console.log('tools.json updated with 150+ words per tool');
