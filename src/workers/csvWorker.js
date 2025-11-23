// insuredmine-assignment/src/workers/csvWorker.js
const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');

// Define schemas directly in worker to avoid path issues
const agentSchema = new mongoose.Schema({
  agentName: { type: String, required: true, trim: true }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  dob: Date,
  address: String,
  phone: String,
  state: String,
  zipCode: String,
  email: String,
  gender: String,
  userType: String
}, { timestamps: true });

const accountSchema = new mongoose.Schema({
  accountName: { type: String, required: true, trim: true }
}, { timestamps: true });

const lobSchema = new mongoose.Schema({
  categoryName: { type: String, required: true, unique: true, trim: true }
}, { timestamps: true });

const carrierSchema = new mongoose.Schema({
  companyName: { type: String, required: true, unique: true, trim: true }
}, { timestamps: true });

const policySchema = new mongoose.Schema({
  policyNumber: { type: String, required: true, unique: true, trim: true },
  policyStartDate: Date,
  policyEndDate: Date,
  policyCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'LOB' },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Carrier' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

// Create models
const Agent = mongoose.model('Agent', agentSchema);
const User = mongoose.model('User', userSchema);
const Account = mongoose.model('Account', accountSchema);
const LOB = mongoose.model('LOB', lobSchema);
const Carrier = mongoose.model('Carrier', carrierSchema);
const Policy = mongoose.model('Policy', policySchema);

// Helper function to log in worker
const log = (message, level = 'info') => {
  const timestamp = new Date().toISOString();
  console.log(`[WORKER ${timestamp}] [${level.toUpperCase()}]: ${message}`);
};

(async () => {
  try {
    log('Worker thread started');
    log(`Connecting to MongoDB: ${workerData.mongoUri}`);
    
    // await mongoose.connect(workerData.mongoUri, {
    //   useNewUrlParser: true,
    //   useUnifiedTopology: true
    // });
    
    await mongoose.connect(workerData.mongoUri);
    
    log('Worker: MongoDB connected successfully');
    
    const records = [];
    let processedCount = 0;
    let errorCount = 0;
    
    log(`Reading CSV file: ${workerData.filePath}`);
    
    fs.createReadStream(workerData.filePath)
      .pipe(csv())
      .on('data', (row) => {
        records.push(row);
      })
      .on('end', async () => {
        try {
          log(`CSV parsing complete. Total records: ${records.length}`);
          
          for (let i = 0; i < records.length; i++) {
            const row = records[i];
            
            try {
              // Skip empty rows
              if (!row.agent || !row.firstname) {
                log(`Skipping empty row ${i + 1}`, 'warn');
                continue;
              }

              // 1. Create/Find Agent
              let agent = await Agent.findOne({ agentName: row.agent });
              if (!agent) {
                agent = await Agent.create({ agentName: row.agent });
                log(`Created new agent: ${row.agent}`);
              }

              // 2. Create/Find User
              let user = await User.findOne({ 
                firstName: row.firstname,
                email: row.email
              });
              if (!user) {
                user = await User.create({
                  firstName: row.firstname,
                  dob: row.dob ? new Date(row.dob) : null,
                  address: row.address,
                  phone: row.phone,
                  state: row.state,
                  zipCode: row.zip,
                  email: row.email,
                  gender: row.gender,
                  userType: row.userType
                });
                log(`Created new user: ${row.firstname}`);
              }

              // 3. Create/Find Account
              if (row.account_name) {
                let account = await Account.findOne({ accountName: row.account_name });
                if (!account) {
                  account = await Account.create({ accountName: row.account_name });
                  log(`Created new account: ${row.account_name}`);
                }
              }

              // 4. Create/Find LOB (Category)
              let lob = null;
              if (row.category_name) {
                lob = await LOB.findOne({ categoryName: row.category_name });
                if (!lob) {
                  lob = await LOB.create({ categoryName: row.category_name });
                  log(`Created new LOB: ${row.category_name}`);
                }
              }

              // 5. Create/Find Carrier (Company)
              let carrier = null;
              if (row.company_name) {
                carrier = await Carrier.findOne({ companyName: row.company_name });
                if (!carrier) {
                  carrier = await Carrier.create({ companyName: row.company_name });
                  log(`Created new carrier: ${row.company_name}`);
                }
              }

              // 6. Create/Update Policy
              if (row.policy_number) {
                await Policy.findOneAndUpdate(
                  { policyNumber: row.policy_number },
                  {
                    policyNumber: row.policy_number,
                    policyStartDate: row.policy_start_date ? new Date(row.policy_start_date) : null,
                    policyEndDate: row.policy_end_date ? new Date(row.policy_end_date) : null,
                    policyCategory: lob?._id,
                    company: carrier?._id,
                    user: user._id
                  },
                  { upsert: true, new: true }
                );
                log(`Processed policy: ${row.policy_number}`);
              }

              processedCount++;
              
              // Log progress every 50 records
              if (processedCount % 50 === 0) {
                log(`Progress: ${processedCount}/${records.length} records processed`);
              }

            } catch (rowError) {
              errorCount++;
              log(`Error processing row ${i + 1}: ${rowError.message}`, 'error');
            }
          }

          log(`Processing complete. Success: ${processedCount}, Errors: ${errorCount}`);
          
          parentPort.postMessage({ 
            success: true, 
            message: `Successfully processed ${processedCount} records. Errors: ${errorCount}`,
            stats: {
              total: records.length,
              processed: processedCount,
              errors: errorCount
            }
          });
          
          await mongoose.connection.close();
          log('Worker: MongoDB connection closed');
          
        } catch (error) {
          log(`Processing error: ${error.message}`, 'error');
          parentPort.postMessage({ 
            success: false, 
            error: error.message,
            stack: error.stack
          });
          await mongoose.connection.close();
        }
      })
      .on('error', (error) => {
        log(`CSV parsing error: ${error.message}`, 'error');
        parentPort.postMessage({ 
          success: false, 
          error: `CSV parsing failed: ${error.message}` 
        });
      });
      
  } catch (error) {
    log(`Worker initialization error: ${error.message}`, 'error');
    parentPort.postMessage({ 
      success: false, 
      error: `Worker failed to start: ${error.message}`,
      stack: error.stack
    });
  }
})();
