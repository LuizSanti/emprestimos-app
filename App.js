import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Modal, Platform,
  Pressable, RefreshControl, SafeAreaView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import * as api from './src/api';
import { estaAtrasado, paraBR, paraISO } from './src/datas';

const FORM_VAZIO = { item: '', pessoa: '', observacao: '', dataLimite: '' };
const ABAS = [
  { chave: 'pendentes', rotulo: 'Pendentes' },
  { chave: 'devolvidos', rotulo: 'Devolvidos' },
];

export default function App() {
  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [aba, setAba] = useState('pendentes');
  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState(null); // objeto ou null
  const [form, setForm] = useState(FORM_VAZIO);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      setItens(await api.listar());
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const abrirNovo = () => { setEditando(null); setForm(FORM_VAZIO); setModal(true); };
  const abrirEdicao = (it) => {
    setEditando(it);
    setForm({
      item: it.item, pessoa: it.pessoa, observacao: it.observacao || '',
      dataLimite: paraBR(it.dataLimite),
    });
    setModal(true);
  };

  const salvar = async () => {
    try {
      setSalvando(true);
      const dados = { ...form, dataLimite: paraISO(form.dataLimite) };
      editando ? await api.atualizar(editando._id, dados) : await api.criar(dados);
      setModal(false);
      await carregar();
    } catch (e) {
      Alert.alert('Atenção', e.message);
    } finally {
      setSalvando(false);
    }
  };

  const alternarDevolucao = async (it) => {
    try {
      await api.atualizar(it._id, { devolvido: !it.devolvido });
      await carregar();
    } catch (e) { Alert.alert('Erro', e.message); }
  };

  const confirmarExclusao = (it) =>
    Alert.alert('Excluir', `Remover "${it.item}" da lista?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try { await api.excluir(it._id); await carregar(); }
          catch (e) { Alert.alert('Erro', e.message); }
        },
      },
    ]);

  const visiveis = itens.filter((i) => (aba === 'pendentes' ? !i.devolvido : i.devolvido));
  const atrasados = itens.filter(estaAtrasado).length;

  const renderItem = ({ item: it }) => {
    const atrasado = estaAtrasado(it);
    return (
      <View style={[s.card, atrasado && s.cardAtrasado]}>
        <Pressable onPress={() => abrirEdicao(it)} style={{ flex: 1 }}>
          <Text style={s.itemNome}>{it.item}</Text>
          <Text style={s.pessoa}>com {it.pessoa}</Text>
          {!!it.observacao && <Text style={s.obs}>{it.observacao}</Text>}
          {!!it.dataLimite && (
            <Text style={[s.data, atrasado && s.dataAtrasada]}>
              {atrasado ? 'Atrasado · ' : 'Devolver até '}{paraBR(it.dataLimite)}
            </Text>
          )}
        </Pressable>
        <View style={s.acoes}>
          <Pressable style={s.btnPequeno} onPress={() => alternarDevolucao(it)}>
            <Text style={s.btnPequenoTxt}>{it.devolvido ? 'Reabrir' : 'Devolveu'}</Text>
          </Pressable>
          <Pressable onPress={() => confirmarExclusao(it)}>
            <Text style={s.excluir}>Excluir</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={s.tela}>
      <StatusBar barStyle="dark-content" />
      <View style={s.header}>
        <Text style={s.titulo}>Quem está com o quê?</Text>
        <Text style={s.sub}>
          {atrasados > 0 ? `${atrasados} item(ns) atrasado(s)` : 'Controle do que você emprestou'}
        </Text>
      </View>

      <View style={s.abas}>
        {ABAS.map((a) => (
          <Pressable key={a.chave} onPress={() => setAba(a.chave)}
            style={[s.aba, aba === a.chave && s.abaAtiva]}>
            <Text style={[s.abaTxt, aba === a.chave && s.abaTxtAtiva]}>{a.rotulo}</Text>
          </Pressable>
        ))}
      </View>

      {carregando ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" />
      ) : erro ? (
        <View style={s.centro}>
          <Text style={s.erro}>{erro}</Text>
          <Pressable style={s.btn} onPress={() => { setCarregando(true); carregar(); }}>
            <Text style={s.btnTxt}>Tentar de novo</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={visiveis}
          keyExtractor={(i) => i._id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={atualizando} onRefresh={() => { setAtualizando(true); carregar(); }} />
          }
          ListEmptyComponent={
            <Text style={s.vazio}>
              {aba === 'pendentes' ? 'Nada emprestado no momento.' : 'Nenhuma devolução registrada.'}
            </Text>
          }
        />
      )}

      <Pressable style={s.fab} onPress={abrirNovo}>
        <Text style={s.fabTxt}>+ Novo</Text>
      </Pressable>

      <Modal visible={modal} animationType="slide" onRequestClose={() => setModal(false)}>
        <SafeAreaView style={s.tela}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: 20 }}>
            <Text style={s.titulo}>{editando ? 'Editar empréstimo' : 'Novo empréstimo'}</Text>

            <Text style={s.label}>Item *</Text>
            <TextInput style={s.input} value={form.item} placeholder="Ex.: Furadeira"
              onChangeText={(t) => setForm({ ...form, item: t })} />

            <Text style={s.label}>Emprestado para *</Text>
            <TextInput style={s.input} value={form.pessoa} placeholder="Ex.: Carlos"
              onChangeText={(t) => setForm({ ...form, pessoa: t })} />

            <Text style={s.label}>Devolver até (DD/MM/AAAA)</Text>
            <TextInput style={s.input} value={form.dataLimite} placeholder="20/12/2026"
              keyboardType="numbers-and-punctuation"
              onChangeText={(t) => setForm({ ...form, dataLimite: t })} />

            <Text style={s.label}>Observação</Text>
            <TextInput style={[s.input, { height: 80 }]} multiline value={form.observacao}
              placeholder="Estado do item, acessórios..."
              onChangeText={(t) => setForm({ ...form, observacao: t })} />

            <Pressable style={[s.btn, salvando && { opacity: 0.6 }]} onPress={salvar} disabled={salvando}>
              <Text style={s.btnTxt}>{salvando ? 'Salvando...' : 'Salvar'}</Text>
            </Pressable>
            <Pressable style={s.btnSec} onPress={() => setModal(false)}>
              <Text style={s.btnSecTxt}>Cancelar</Text>
            </Pressable>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f6f5f2' },
  header: { padding: 20, paddingTop: Platform.OS === 'android' ? 40 : 20 },
  titulo: { fontSize: 24, fontWeight: '700', color: '#222' },
  sub: { color: '#666', marginTop: 4 },
  abas: { flexDirection: 'row', marginHorizontal: 16, backgroundColor: '#e8e6e0', borderRadius: 10, padding: 4 },
  aba: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  abaAtiva: { backgroundColor: '#fff' },
  abaTxt: { color: '#666', fontWeight: '600' },
  abaTxtAtiva: { color: '#222' },
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  cardAtrasado: { borderColor: '#d9534f' },
  itemNome: { fontSize: 17, fontWeight: '700', color: '#222' },
  pessoa: { color: '#444', marginTop: 2 },
  obs: { color: '#777', marginTop: 4, fontSize: 13 },
  data: { color: '#555', marginTop: 6, fontSize: 13 },
  dataAtrasada: { color: '#d9534f', fontWeight: '700' },
  acoes: { justifyContent: 'space-between', alignItems: 'flex-end', marginLeft: 10 },
  btnPequeno: { backgroundColor: '#2f6f4f', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 },
  btnPequenoTxt: { color: '#fff', fontWeight: '600', fontSize: 13 },
  excluir: { color: '#d9534f', fontSize: 13, marginTop: 10 },
  vazio: { textAlign: 'center', color: '#888', marginTop: 40 },
  centro: { alignItems: 'center', padding: 24 },
  erro: { color: '#d9534f', textAlign: 'center', marginBottom: 12 },
  fab: { position: 'absolute', right: 20, bottom: 30, backgroundColor: '#2f6f4f', paddingVertical: 14, paddingHorizontal: 22, borderRadius: 30, elevation: 4 },
  fabTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  label: { marginTop: 14, marginBottom: 4, fontWeight: '600', color: '#333' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 16 },
  btn: { backgroundColor: '#2f6f4f', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 24 },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnSec: { padding: 14, alignItems: 'center' },
  btnSecTxt: { color: '#666', fontWeight: '600' },
});
