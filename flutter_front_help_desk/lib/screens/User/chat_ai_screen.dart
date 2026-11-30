import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import '../../widgets/custom_app_bar.dart';

class ChatAiScreen extends StatefulWidget {
  const ChatAiScreen({super.key});

  @override
  State<ChatAiScreen> createState() => _ChatAiScreenState();
}

class _ChatAiScreenState extends State<ChatAiScreen> {
  final TextEditingController _controller = TextEditingController();
  final List<_Message> _messages = [];
  bool _isSending = false;

  // Google Gemini OpenAI‑compatible endpoint
  static const String _apiUrl =
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';

  static const String _apiKey = String.fromEnvironment('GEMINI_API_KEY');

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _sendMessage() async {
    final text = _controller.text.trim();
    if (text.isEmpty || _isSending) return;

    setState(() {
      _messages.add(_Message(text: text, fromUser: true));
      _isSending = true;
    });
    _controller.clear();

    try {
      final reply = await _callAiApi();
      if (!mounted) return;
      setState(() {
        _messages.add(_Message(text: reply, fromUser: false));
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _messages.add(
          _Message(
            text: 'Erreur lors de l’appel à l’API: $e',
            fromUser: false,
          ),
        );
      });
    } finally {
      if (mounted) {
        setState(() {
          _isSending = false;
        });
      }
    }
  }

  Future<String> _callAiApi() async {
    if (_apiKey.isEmpty) {
      return 'Clé API Gemini non configurée. Lancez l’app avec --dart-define=GEMINI_API_KEY=VOTRE_CLE.';
    }
    // Build messages in OpenAI-style format
    final messages = _messages.map((m) {
      return {
        'role': m.fromUser ? 'user' : 'assistant',
        'content': m.text,
      };
    }).toList();

    final response = await http.post(
      Uri.parse(_apiUrl),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $_apiKey',
      },
      body: jsonEncode({
        'model': 'gemini-2.5-flash', // or another Gemini model you enable
        'messages': messages,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception('Code HTTP ${response.statusCode}: ${response.body}');
    }

    final data = jsonDecode(response.body) as Map<String, dynamic>;
    final content =
    data['choices']?[0]?['message']?['content'] as String?;
    if (content == null || content.trim().isEmpty) {
      return 'Réponse vide de l’API.';
    }
    return content.trim();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const CustomAppBar(title: 'Chat avec AI'),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final msg = _messages[index];
                final alignment =
                msg.fromUser ? Alignment.centerRight : Alignment.centerLeft;
                final color =
                msg.fromUser ? Colors.blue[200] : Colors.grey[300];

                return Align(
                  alignment: alignment,
                  child: Container(
                    margin: const EdgeInsets.symmetric(vertical: 4),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 8,
                    ),
                    decoration: BoxDecoration(
                      color: color,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(msg.text),
                  ),
                );
              },
            ),
          ),
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.all(8),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _controller,
                    decoration: const InputDecoration(
                      hintText: 'Posez votre question…',
                      border: OutlineInputBorder(),
                    ),
                    onSubmitted: (_) => _sendMessage(),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton(
                  icon: _isSending
                      ? const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                      : const Icon(Icons.send),
                  onPressed: _isSending ? null : _sendMessage,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Message {
  final String text;
  final bool fromUser;

  _Message({required this.text, required this.fromUser});
}
