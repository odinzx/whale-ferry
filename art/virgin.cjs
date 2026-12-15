const {paper}=require('./paper.cjs'),sharp=require('sharp');
sharp(paper(true,true)).resize(1200,655).webp({quality:84}).toFile('art/virgin.webp').then(info=>console.log('Blank proof',info.size));
