package com.nexfind.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

private val Bg = Color(0xFF09090D)
private val Panel = Color(0xFF17171F)
private val Purple = Color(0xFF9B7BFF)
private val Ink = Color(0xFFF4F2FA)
private val Muted = Color(0xFF9A96A8)
private data class Media(val id:String,val title:String,val thumb:String,val url:String,val source:String)
private val http = OkHttpClient.Builder().callTimeout(20, TimeUnit.SECONDS).build()

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState); setContent { NexFindApp() } }
}

@Composable private fun NexFindApp() {
    var query by remember { mutableStateOf("") }
    var kind by remember { mutableStateOf("images") }
    var safe by remember { mutableStateOf(true) }
    var apiBase by remember { mutableStateOf(BuildConfig.DEFAULT_API_BASE_URL) }
    var showSettings by remember { mutableStateOf(false) }
    var loading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf("") }
    var results by remember { mutableStateOf(emptyList<Media>()) }
    var providers by remember { mutableStateOf("") }
    val scope = rememberCoroutineScope()
    fun searchNow() {
        if (query.isBlank()) { errorMessage = "Masukkan kata pencarian."; return }
        loading = true
        errorMessage = ""
        scope.launch {
            try {
                val base = apiBase.trim().trimEnd('/')
                require(base.startsWith("https://") || base.startsWith("http://")) { "URL backend harus diawali https:// atau http://" }
                val encoded = URLEncoder.encode(query, "UTF-8")
                val safeParam = if (safe) "true" else "false"
                val request = Request.Builder().url("$base/api/search?q=$encoded&type=$kind&safe_search=$safeParam&page=1&per_page=30").get().build()
                val payload = withContext(Dispatchers.IO) {
                    http.newCall(request).execute().use { response ->
                        if (!response.isSuccessful) error("API HTTP ${response.code}")
                        response.body?.string() ?: "{}"
                    }
                }
                val json = JSONObject(payload)
                val arr = json.optJSONArray("items")
                val found = mutableListOf<Media>()
                if (arr != null) for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    found += Media(o.optString("id"), o.optString("title"), o.optString("thumbnail"), o.optString("url"), o.optString("source"))
                }
                results = found
                providers = json.optJSONArray("providers")?.let { a -> (0 until a.length()).joinToString { a.optString(it) } } ?: ""
                val warnings = json.optJSONArray("warnings")
                if (warnings != null && warnings.length() > 0) errorMessage = (0 until warnings.length()).joinToString { warnings.optString(it) }
                if (found.isEmpty() && errorMessage.isBlank()) errorMessage = "Belum ada hasil. Coba kata pencarian lain."
            } catch (e: Exception) {
                errorMessage = e.message ?: "Gagal menghubungi server."
            } finally {
                loading = false
            }
        }
    }
    MaterialTheme(colorScheme = darkColorScheme(primary=Purple, background=Bg, surface=Panel)) {
        Surface(Modifier.fillMaxSize(), color=Bg) {
            Column(Modifier.fillMaxSize().padding(horizontal=18.dp)) {
                Row(Modifier.fillMaxWidth().padding(top=24.dp,bottom=18.dp), verticalAlignment=Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("NEXFIND", color=Ink, fontSize=25.sp, fontWeight=FontWeight.Black, letterSpacing=2.sp)
                        Text("DISCOVER BEYOND", color=Muted, fontSize=10.sp, letterSpacing=3.sp)
                    }
                    IconButton(onClick={showSettings=true}) { Icon(Icons.Default.Tune, "Settings", tint=Purple) }
                }
                OutlinedTextField(value=query,onValueChange={query=it},modifier=Modifier.fillMaxWidth(),placeholder={Text("Cari gambar atau video...",color=Muted)},singleLine=true,keyboardOptions=KeyboardOptions(imeAction=ImeAction.Search),keyboardActions=KeyboardActions(onSearch={searchNow()}),shape=RoundedCornerShape(16.dp),trailingIcon={IconButton(onClick={searchNow}) { Icon(Icons.Default.Search,"Search",tint=Purple) } })
                Spacer(Modifier.height(14.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    FilterChip(selected=kind=="images",onClick={kind="images"},label={Text("Gambar")})
                    FilterChip(selected=kind=="videos",onClick={kind="videos"},label={Text("Video")})
                    Spacer(Modifier.weight(1f))
                    Row(verticalAlignment=Alignment.CenterVertically) { Text("Safe",color=Muted,fontSize=12.sp); Switch(checked=safe,onCheckedChange={safe=it}) }
                }
                Spacer(Modifier.height(10.dp))
                if(loading) LinearProgressIndicator(Modifier.fillMaxWidth(),color=Purple)
                if(errorMessage.isNotBlank()) Text(errorMessage,color=Color(0xFFFF9C9C),fontSize=12.sp,modifier=Modifier.padding(vertical=8.dp))
                if(providers.isNotBlank()) Text("Sumber: $providers",color=Muted,fontSize=11.sp,modifier=Modifier.padding(bottom=8.dp))
                if(results.isEmpty() && !loading) Box(Modifier.fillMaxSize(),contentAlignment=Alignment.Center) { Column(horizontalAlignment=Alignment.CenterHorizontally) { Text("Temukan sesuatu yang baru.",color=Ink,fontSize=17.sp,fontWeight=FontWeight.SemiBold); Text("Hasil pencarian dari provider yang terhubung akan muncul di sini.",color=Muted,fontSize=12.sp) } }
                else LazyVerticalGrid(columns=GridCells.Fixed(2),contentPadding=PaddingValues(bottom=24.dp),horizontalArrangement=Arrangement.spacedBy(10.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                    items(results,key={it.id}) { item -> Column(Modifier.clip(RoundedCornerShape(14.dp)).background(Panel).clickable { /* preview is provider page URL in next iteration */ }) {
                        AsyncImage(model=item.thumb,contentDescription=item.title,modifier=Modifier.fillMaxWidth().height(150.dp),contentScale=androidx.compose.ui.layout.ContentScale.Crop)
                        Text(item.title,color=Ink,fontSize=12.sp,maxLines=2,modifier=Modifier.padding(horizontal=9.dp,vertical=7.dp))
                        Text(item.source,color=Purple,fontSize=10.sp,modifier=Modifier.padding(start=9.dp,bottom=9.dp))
                    } }
                }
            }
            if(showSettings) AlertDialog(onDismissRequest={showSettings=false},containerColor=Panel,title={Text("Pengaturan API",color=Ink)},text={Column { Text("URL backend NEXFIND",color=Muted,fontSize=12.sp); Spacer(Modifier.height(8.dp)); OutlinedTextField(value=apiBase,onValueChange={apiBase=it},singleLine=true,placeholder={Text("https://server-anda.com/")}) }},confirmButton={TextButton(onClick={showSettings=false}) { Text("Simpan",color=Purple) }},dismissButton={TextButton(onClick={showSettings=false}) { Text("Tutup",color=Muted) }})
        }
    }
}
