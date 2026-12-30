package org.recall.probe

import org.junit.Assert.assertEquals
import org.junit.Test

class BridgeTest {
    external fun remaining(used: Int): Int

    @Test fun rustBudget() {
        val apk = androidx.test.platform.app.InstrumentationRegistry.getInstrumentation().context.applicationInfo.sourceDir
        val abi = android.os.Build.SUPPORTED_64_BIT_ABIS.first()
        System.load("$apk!/lib/$abi/libreceipt.so")
        assertEquals(MAX_BYTES, remaining(0))
        assertEquals(0, remaining(MAX_BYTES))
        assertEquals(-1, remaining(MAX_BYTES + 1))
    }
}
