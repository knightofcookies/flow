package com.example.flow.sms

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.telephony.SmsMessage
import com.example.flow.data.local.DatabaseProvider
import com.example.flow.data.repository.SmsRepository
import com.example.flow.sms.parser.SmsParser
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class SmsReceiver : BroadcastReceiver() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun onReceive(context: Context?, intent: Intent?) {
        if (intent?.action == Telephony.Sms.Intents.SMS_RECEIVED_ACTION) {
            val messages = getSmsMessagesFromIntent(intent)
            context?.let {
                processSmsMessages(it, messages)
            }
        }
    }

    private fun getSmsMessagesFromIntent(intent: Intent): Array<SmsMessage> {
        val pdus = intent.extras?.get("pdus") as Array<*>?
        val format = intent.extras?.getString("format")

        return if (pdus != null) {
            pdus.map {
                SmsMessage.createFromPdu(it as ByteArray, format)
            }.filterNotNull().toTypedArray()
        } else {
            emptyArray()
        }
    }

    private fun processSmsMessages(context: Context, messages: Array<SmsMessage>) {
        scope.launch {
            val database = DatabaseProvider.getDatabase(context)
            val smsParser = SmsParser()
            val smsRepository = SmsRepository(
                smsDao = database.smsDao(),
                transactionDao = database.transactionDao(),
                smsParser = smsParser
            )

            messages.forEach { smsMessage ->
                val messageBody = smsMessage.messageBody
                smsRepository.processIncomingSms(messageBody)
            }
        }
    }
}
